import { imageProcessorService }          from './imageProcessor.service';
import { receiptQualityAnalyzerService }  from './receiptQualityAnalyzer.service';
import { visionOCRService }               from './visionOCR.service';
import { receiptParserService }           from './receiptParser.service';
import { receiptValidatorService }        from './receiptValidator.service';
import { receiptNormalizerService }       from './receiptNormalizer.service';
import { categoryPredictionService }      from './categoryPrediction.service';
import { confidenceCalculatorService }    from './confidenceCalculator.service';
import { perFieldConfidenceService }      from './perFieldConfidence.service';
import { merchantIntelligenceService }    from './merchantIntelligence.service';
import { accountRecommendationService }   from './accountRecommendation.service';
import { receiptDraftService }            from './receiptDraft.service';
import { duplicateDetectionService }      from './duplicateDetection.service';
import { categoryMemoryService }          from './categoryMemory.service';
import { receiptInsightsService }         from './receiptInsights.service';
import { ocrAnalyticsService }            from './ocrAnalytics.service';
import { transactionRepository }          from '../repositories/transaction.repository';
import { budgetRepository }               from '../repositories/budget.repository';
import { reportService }                  from './report.service';
import { prisma }                         from '../prisma/client';
import type { ReceiptDraft }              from './receiptDraft.service';
import type { DuplicateCheckResult }      from './duplicateDetection.service';
import type { PerFieldConfidence }        from './perFieldConfidence.service';
import type { QualityAnalysis }           from './receiptQualityAnalyzer.service';
import type { MerchantProfile }           from './merchantIntelligence.service';
import type { AccountRecommendation }     from './accountRecommendation.service';

// ─── Public API Types ──────────────────────────────────────────────────────

export interface ScanReceiptResponse extends ReceiptDraft {
  // Quality
  qualityWarnings:    string[];
  qualityScore:       number;

  // Per-field confidence for UI highlighting
  fieldConfidence:    PerFieldConfidence;

  // Merchant intelligence
  normalizedMerchant: string;
  merchantProfile: {
    isRecurring:  boolean;
    visitCount:   number;
  };

  // Smart account recommendation
  recommendedAccountId: string;
  accountRecommendationReason: string;
}

export interface ConfirmReceiptDTO {
  accountId?:    string;
  merchant:      string;
  amount:        number;
  category:      string;
  date:          string;
  paymentMethod?: string;
  currency?:     string;
  description?:  string;
  notes?:        string;
  items?:        Array<{ name: string; qty: number; price: number }>;
  // Continuous learning: user corrections compared to AI suggestions
  corrections?: {
    merchantChanged?:      boolean;
    categoryChanged?:      boolean;
    paymentMethodChanged?: boolean;
    accountChanged?:       boolean;
    originalCategory?:     string;
  };
}

// ─── ReceiptService ─────────────────────────────────────────────────────────

/**
 * Orchestrator for the AI Receipt Intelligence Pipeline.
 *
 * analyzeReceipt()          → full scan pipeline (no DB writes)
 * confirmAndIngestReceipt() → saves transaction + learns from corrections
 *
 * Pipeline stages for analyzeReceipt():
 *   1.  ImageProcessorService          — preprocess image
 *   1.5 ReceiptQualityAnalyzerService  — quality check (may block Gemini)
 *   2.  VisionOCRService               — extract raw text
 *   2.5 MerchantIntelligenceService    — normalize merchant from OCR
 *   3.  [PARALLEL] ReceiptParserService + CategoryPredictionService
 *   4.  ReceiptValidatorService        — Zod validation
 *   5.  ReceiptNormalizerService
 *   5.5 MerchantIntelligenceService    — normalize merchant from parsed data
 *   6.  ConfidenceCalculatorService    — aggregate score
 *   6.5 PerFieldConfidenceService      — per-field scores for UI
 *   7.  CategoryMemoryService          — user's learned category overrides
 *   8.  DuplicateDetectionService      — fingerprint + amount/date check
 *   9.  AccountRecommendationService   — smart account pre-selection
 *   9.5 ReceiptDraftService            — assemble final payload
 *   9.6 OcrAnalyticsService            — record metrics (non-blocking)
 */
export class ReceiptService {
  private pipelineStart = 0;

  // ── Stage: Full Scan Pipeline ─────────────────────────────────────────────

  async analyzeReceipt(
    userId:     string,
    base64Data: string,
    mimeType:   string
  ): Promise<ScanReceiptResponse> {
    this.pipelineStart = Date.now();
    console.log(`\n[ReceiptService] ══════════════════════════════════════════`);
    console.log(`[ReceiptService] 📤 OCR Pipeline Started — userId: ${userId}`);

    if (!base64Data || base64Data.trim() === '') {
      throw new Error('No image data provided. Please upload a valid receipt image.');
    }

    // ── Stage 1: Image Preprocessing ────────────────────────────────────
    const processed = await imageProcessorService.process(base64Data, mimeType);

    // ── Stage 1.5: Image Quality Analysis ───────────────────────────────
    const quality: QualityAnalysis = await receiptQualityAnalyzerService.analyze(
      processed.base64, processed.mimeType
    );

    // Block pipeline only on critically poor images
    if (quality.blockPipeline) {
      const err = new Error(
        `Image quality is too poor to scan: ${quality.warnings.join(' ')}`
      );
      (err as any).qualityWarnings = quality.warnings;
      (err as any).qualityScore    = quality.score;
      (err as any).statusCode      = 422;
      throw err;
    }

    // ── Stage 2: Vision OCR — extract raw text ───────────────────────────
    const ocrText = await visionOCRService.extractText(processed.base64, processed.mimeType);

    // ── Stage 3: Parallel — Parser + Category Prediction ─────────────────
    console.log(`[ReceiptService] ⚡ Running ReceiptParser + CategoryPrediction in parallel...`);
    const [rawParsed, predictedCategory] = await Promise.all([
      receiptParserService.parse(ocrText),
      categoryPredictionService.predict(ocrText),
    ]);

    // ── Stage 4: Zod Validation ──────────────────────────────────────────
    const validation = receiptValidatorService.validate(rawParsed);
    if (!validation.success) {
      throw new Error(`Receipt validation failed:\n${validation.errors.join('\n')}`);
    }

    // ── Stage 5: Normalization ───────────────────────────────────────────
    const normalized = receiptNormalizerService.normalize(validation.data);

    // ── Stage 5.5: Merchant Intelligence — normalize + load profile ──────
    const normalizedMerchant = merchantIntelligenceService.normalize(normalized.merchant);
    const merchantProfile    = await merchantIntelligenceService.getProfile(userId, normalizedMerchant);

    // Apply merchant's remembered category if present
    const merchantCategory = merchantProfile?.category ?? null;

    // ── Stage 6: Deterministic Confidence Score ──────────────────────────
    const confidence    = confidenceCalculatorService.calculate(normalized, predictedCategory);
    const fieldConfidence = perFieldConfidenceService.calculate(normalized, predictedCategory);

    // ── Stage 7: Category Memory (user's learned overrides, priority chain) ─
    const rememberedCategory = merchantCategory
      ?? await categoryMemoryService.getCategoryForMerchant(userId, normalizedMerchant)
      ?? null;
    const finalCategory = rememberedCategory ?? predictedCategory;
    if (rememberedCategory) {
      console.log(`[ReceiptService] 🧠 Category memory override: "${normalizedMerchant}" → "${rememberedCategory}"`);
    }

    // ── Stage 8: Duplicate Detection ────────────────────────────────────
    const firstItemName   = normalized.items[0]?.name ?? '';
    const duplicateCheck: DuplicateCheckResult = await duplicateDetectionService.checkDuplicate(
      userId, normalizedMerchant, normalized.total, normalized.date, firstItemName
    );
    if (duplicateCheck.isDuplicate) {
      console.warn(`[ReceiptService] ⚠️  Duplicate [${duplicateCheck.duplicateMethod}]: ${duplicateCheck.reason}`);
    } else {
      console.log(`[ReceiptService] ✅ Duplicate check — no duplicate found`);
    }

    // ── Stage 9: Fetch user accounts ────────────────────────────────────
    const userAccounts = await prisma.account.findMany({
      where:   { userId, isArchived: false },
      select:  { id: true, name: true, type: true, currentBalance: true },
      orderBy: { isDefault: 'desc' },
    });

    // ── Stage 9.5: Smart Account Recommendation ──────────────────────────
    const accountRec: AccountRecommendation | null = await accountRecommendationService.recommend(
      userId,
      normalized.paymentMethod,
      finalCategory,
      merchantProfile?.accountType ?? null,
      userAccounts
    );

    // ── Stage 9.6: Assemble Draft ─────────────────────────────────────────
    const baseDraft = receiptDraftService.buildDraft(
      normalized,
      finalCategory as any,
      confidence,
      duplicateCheck,
      userAccounts
    );

    const processingMs = Date.now() - this.pipelineStart;

    // ── Stage 9.7: Analytics (non-blocking, best-effort) ──────────────────
    ocrAnalyticsService.trackScan({
      processingMs,
      confidence,
      merchantRecognized: normalizedMerchant !== 'Unknown Merchant',
      isDuplicate:        duplicateCheck.isDuplicate,
      categoryChanged:    false, // unknown at scan time
      qualityScore:       quality.score,
    });

    const response: ScanReceiptResponse = {
      ...baseDraft,
      qualityWarnings:             quality.warnings,
      qualityScore:                quality.score,
      fieldConfidence,
      normalizedMerchant,
      merchantProfile: {
        isRecurring: merchantProfile?.isRecurring ?? false,
        visitCount:  merchantProfile?.visitCount ?? 0,
      },
      recommendedAccountId:        accountRec?.accountId ?? (userAccounts[0]?.id ?? ''),
      accountRecommendationReason: accountRec?.reason    ?? 'Default account',
    };

    console.log(`[ReceiptService] ✅ OCR Pipeline Completed in ${processingMs}ms — ${normalizedMerchant} ${normalized.currency}${normalized.total}`);
    console.log(`[ReceiptService] ══════════════════════════════════════════\n`);

    return response;
  }

  // ── Stage: Confirm & Ingest ───────────────────────────────────────────────

  /**
   * Saves confirmed transaction to DB, applies continuous learning from
   * corrections, records scan fingerprint, generates AI insights.
   *
   * DB writes happen ONLY here — never in the scan pipeline.
   */
  async confirmAndIngestReceipt(userId: string, dto: ConfirmReceiptDTO) {
    const start = Date.now();
    console.log(`[ReceiptService] 💾 Transaction Confirmed — ${dto.merchant} ${dto.currency || '₹'}${dto.amount}`);

    // ── Resolve target account ────────────────────────────────────────────
    let targetAccountId = dto.accountId;
    if (!targetAccountId) {
      const defaultAccount = await prisma.account.findFirst({
        where:   { userId, isArchived: false },
        orderBy: { isDefault: 'desc' },
      });
      if (!defaultAccount) {
        throw new Error('No active financial account found. Please add an account first.');
      }
      targetAccountId = defaultAccount.id;
      console.log(`[ReceiptService] 🏦 Defaulting to account: ${defaultAccount.name}`);
    }

    const finalAccountId: string = targetAccountId || '';

    const normalizedMerchant = merchantIntelligenceService.normalize(dto.merchant);

    // ── Continuous Learning from corrections ──────────────────────────────
    if (dto.corrections) {
      const { categoryChanged, paymentMethodChanged, accountChanged } = dto.corrections;

      if (categoryChanged || paymentMethodChanged || accountChanged) {
        console.log(`[ReceiptService] 🎓 Learning from user corrections...`);

        // Resolve account type for this account
        let accountType: string | undefined;
        if (accountChanged && dto.accountId) {
          const acct = await prisma.account.findUnique({
            where:  { id: dto.accountId },
            select: { type: true },
          });
          accountType = acct?.type ?? undefined;
        }

        await merchantIntelligenceService.applyCorrections(userId, normalizedMerchant, {
          ...(categoryChanged     && { category:     dto.category }),
          ...(paymentMethodChanged && { paymentMethod: dto.paymentMethod }),
          ...(accountType         && { accountType }),
        });
      }
    }

    // ── Save category memory ──────────────────────────────────────────────
    categoryMemoryService.rememberCategory(userId, normalizedMerchant, dto.category);
    console.log(`[ReceiptService] 🧠 Category memory updated: "${normalizedMerchant}" → "${dto.category}"`);

    // ── Record merchant visit ─────────────────────────────────────────────
    const accountForType = dto.accountId
      ? await prisma.account.findUnique({ where: { id: dto.accountId }, select: { type: true } })
      : null;

    await merchantIntelligenceService.recordVisit(userId, dto.merchant, normalizedMerchant, {
      category:      dto.category,
      paymentMethod: dto.paymentMethod,
      accountType:   accountForType?.type ?? undefined,
    });

    // ── Create transaction ────────────────────────────────────────────────
    const notesSummary = dto.items && dto.items.length > 0
      ? `Items: ${dto.items.map((i) => `${i.name} (×${i.qty})`).join(', ')}`
      : dto.notes;

    const txDate    = new Date(dto.date);
    const validDate = isNaN(txDate.getTime()) ? new Date() : txDate;

    const transaction = await transactionRepository.createTransactionWithBalance(userId, {
      accountId:     finalAccountId,
      amount:        Math.abs(dto.amount),
      type:          'EXPENSE',
      category:      dto.category,
      merchant:      normalizedMerchant,
      description:   dto.description || `Receipt scan — ${normalizedMerchant}`,
      notes:         notesSummary,
      paymentMethod: dto.paymentMethod || 'Credit Card',
      date:          validDate,
    });
    console.log(`[ReceiptService] ✅ Transaction Created: ID ${transaction.id}`);

    // ── Record receipt fingerprint for future dedup ───────────────────────
    const firstItemName = dto.items?.[0]?.name ?? '';
    await duplicateDetectionService.recordScan(
      userId,
      normalizedMerchant,
      dto.amount,
      dto.currency || '₹',
      dto.date,
      0,    // confidence not stored at confirm time
      0,    // quality score not available at confirm time
      Date.now() - start,
      firstItemName
    );

    // ── Generate AI Insights ──────────────────────────────────────────────
    const receiptInsights = await receiptInsightsService.generate(
      userId, normalizedMerchant, dto.amount, dto.category, dto.currency || '₹'
    );

    // ── Refresh Financial Analysis Engine ─────────────────────────────────
    const now        = new Date();
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const periodEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const refreshedInsights = await reportService.getHomeFeed(userId, periodStart, periodEnd, []);
    console.log(`[ReceiptService] ✅ AI Insights Refreshed — hero status: ${refreshedInsights.hero.status}`);

    // ── Synthesize AI feedback message ────────────────────────────────────
    const currentMonthBudget = await budgetRepository.findMonthlyBudget(
      userId, now.getMonth() + 1, now.getFullYear()
    );
    let budgetFeedback = `Great job tracking this expense! Your spending habits look disciplined.`;

    if ((currentMonthBudget?.categories?.length ?? 0) > 0) {
      const catBudget = currentMonthBudget!.categories.find(
        (c: { category: string; limit: number }) =>
          c.category.toLowerCase() === dto.category.toLowerCase()
      );
      if (catBudget) {
        budgetFeedback = `You're within your ${dto.category} budget limit (${dto.currency || '₹'}${catBudget.limit.toLocaleString()}). Keep it up!`;
      }
    }

    const heroStatus = refreshedInsights.hero.status;
    if (heroStatus === 'ATTENTION') {
      budgetFeedback = `⚠️ After this expense, your cash flow needs attention. ${refreshedInsights.hero.statusSubtext}`;
    } else if (heroStatus === 'FAIR') {
      budgetFeedback = `You're on track. ${refreshedInsights.coach?.biggestOpportunity ?? ''}`.trim();
    }

    const aiFeedback = {
      title:         'Receipt Processed ✅',
      headline:      `${normalizedMerchant} • ${dto.currency || '₹'}${Number(dto.amount).toLocaleString()}`,
      aiCommentary:  `🤖 ${budgetFeedback}`,
      category:      dto.category,
      transactionId: transaction.id,
      heroStatus,
    };

    return {
      success: true,
      transaction,
      aiFeedback,
      receiptInsights,
      refreshedInsights,
    };
  }
}

export const receiptService = new ReceiptService();
