import { prisma } from '../prisma/client';

// ─── Account Type Priority Maps ────────────────────────────────────────────

const PAYMENT_TO_ACCOUNT_TYPE: Record<string, string[]> = {
  'UPI':            ['WALLET', 'CHECKING', 'SAVINGS'],
  'Digital Wallet': ['WALLET', 'CHECKING'],
  'Cash':           ['CHECKING', 'SAVINGS', 'WALLET'],
  'Credit Card':    ['CREDIT_CARD'],
  'Debit Card':     ['CHECKING', 'SAVINGS'],
  'Unknown':        ['CHECKING', 'SAVINGS', 'WALLET', 'CREDIT_CARD'],
};

// ─── Types ─────────────────────────────────────────────────────────────────

export interface AccountRecommendation {
  accountId:   string;
  accountName: string;
  accountType: string;
  reason:      string;
}

// ─── AccountRecommendationService ──────────────────────────────────────────

/**
 * Single Responsibility: recommend the most suitable account for a receipt.
 *
 * Priority order:
 * 1. Merchant profile's remembered accountType
 * 2. paymentMethod → account type affinity
 * 3. Most-used account for this category (transaction history)
 * 4. User's default account
 */
export class AccountRecommendationService {
  async recommend(
    userId:        string,
    paymentMethod: string,
    category:      string,
    merchantAccountType: string | null,
    userAccounts: Array<{ id: string; name: string; type: string; currentBalance: number }>
  ): Promise<AccountRecommendation | null> {
    if (!userAccounts || userAccounts.length === 0) return null;

    // ── Priority 1: Merchant's remembered account type ─────────────────────
    if (merchantAccountType) {
      const match = userAccounts.find((a) => a.type === merchantAccountType);
      if (match) {
        console.log(`[AccountRecommendation] ✅ Merchant memory match: ${match.name} (${match.type})`);
        return {
          accountId:   match.id,
          accountName: match.name,
          accountType: match.type,
          reason:      `Previously used for this merchant`,
        };
      }
    }

    // ── Priority 2: Payment method affinity ───────────────────────────────
    const preferredTypes = PAYMENT_TO_ACCOUNT_TYPE[paymentMethod] ?? PAYMENT_TO_ACCOUNT_TYPE['Unknown'];
    for (const accountType of preferredTypes) {
      const match = userAccounts.find((a) => a.type === accountType);
      if (match) {
        console.log(`[AccountRecommendation] ✅ Payment method match: ${match.name} (${match.type}) for ${paymentMethod}`);
        return {
          accountId:   match.id,
          accountName: match.name,
          accountType: match.type,
          reason:      `Matches ${paymentMethod} payment method`,
        };
      }
    }

    // ── Priority 3: Most-used account for this category ──────────────────
    try {
      const txHistory = await prisma.transaction.groupBy({
        by:     ['accountId'],
        where:  {
          account:  { userId },
          category: { equals: category, mode: 'insensitive' },
        },
        _count: { accountId: true },
        orderBy: { _count: { accountId: 'desc' } },
        take:   1,
      });

      if (txHistory.length > 0) {
        const topAccountId = txHistory[0].accountId;
        const match = userAccounts.find((a) => a.id === topAccountId);
        if (match) {
          console.log(`[AccountRecommendation] ✅ Category history match: ${match.name} (most used for ${category})`);
          return {
            accountId:   match.id,
            accountName: match.name,
            accountType: match.type,
            reason:      `Most used for ${category}`,
          };
        }
      }
    } catch (err: any) {
      console.warn('[AccountRecommendation] Category history lookup error:', err.message);
    }

    // ── Priority 4: First account (default) ─────────────────────────────
    const fallback = userAccounts[0];
    console.log(`[AccountRecommendation] ℹ️  Falling back to default account: ${fallback.name}`);
    return {
      accountId:   fallback.id,
      accountName: fallback.name,
      accountType: fallback.type,
      reason:      'Default account',
    };
  }
}

export const accountRecommendationService = new AccountRecommendationService();
