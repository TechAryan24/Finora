import { prisma } from '../prisma/client';

// ─── Merchant Name Normalization Rules ─────────────────────────────────────
//
// Applied in order. Each rule strips a common suffix/prefix pattern that
// appears in raw merchant strings from POS terminals and receipts.
// ─────────────────────────────────────────────────────────────────────────────

const STRIP_PATTERNS: RegExp[] = [
  // Branch/store numbers: "#104", "NO.12", "NO 12", "STORE 201", "OUTLET 3"
  /\s*#\s*\d+/gi,
  /\s+NO\.?\s*\d+/gi,
  /\s+STORE\s+\d+/gi,
  /\s+OUTLET\s*\d*/gi,
  /\s+BRANCH\s*\d*/gi,
  /\s+UNIT\s+\d+/gi,

  // Location suffixes — Indian cities & generic location words
  /\s+(NAVI\s+)?MUMBAI/gi,
  /\s+DELHI/gi,
  /\s+BANGALORE|BENGALURU/gi,
  /\s+HYDERABAD/gi,
  /\s+CHENNAI|MADRAS/gi,
  /\s+PUNE/gi,
  /\s+KOLKATA|CALCUTTA/gi,
  /\s+AHMEDABAD/gi,
  /\s+JAIPUR/gi,
  /\s+SURAT/gi,
  /\s+LUCKNOW/gi,
  /\s+KOCHI|COCHIN/gi,
  /\s+GURGAON|GURUGRAM/gi,
  /\s+NOIDA/gi,
  /\s+BELAPUR/gi,
  /\s+THANE/gi,
  /\s+BANDRA/gi,

  // Generic location words
  /\s+(ROAD|RD|MARG|NAGAR|SECTOR|MARKET|MALL|PLAZA|COMPLEX|CENTRE|CENTER)(\s+\w+)?$/gi,

  // Legal entity suffixes
  /\s+(PVT\.?\s*LTD\.?|LTD\.?|LLC|INC\.?|CORP\.?|CO\.?)$/gi,

  // Trailing punctuation/numbers
  /[-_]\d{3,}$/g,
];

// ─── Known brand corrections (raw → normalized) ─────────────────────────────

const BRAND_MAP: Record<string, string> = {
  'DMART': 'DMart',
  'D-MART': 'DMart',
  'D MART': 'DMart',
  'KFC': 'KFC',
  'STARBUCKS': 'Starbucks',
  'MCDONALDS': "McDonald's",
  'MC DONALDS': "McDonald's",
  'MCDONALD': "McDonald's",
  'DOMINOS': "Domino's",
  'DOMINO': "Domino's",
  'AMAZON': 'Amazon',
  'FLIPKART': 'Flipkart',
  'BLINKIT': 'Blinkit',
  'GROFERS': 'Blinkit',
  'BIGBASKET': 'BigBasket',
  'BIG BASKET': 'BigBasket',
  'ZOMATO': 'Zomato',
  'SWIGGY': 'Swiggy',
  'RELIANCE': 'Reliance',
  'RELIANCE FRESH': 'Reliance Fresh',
  'RELIANCE SMART': 'Reliance Smart',
  'SPENCERS': "Spencer's",
  'SPENCER': "Spencer's",
  'NILGIRIS': 'Nilgiris',
  'MORE SUPERMARKET': 'More Supermarket',
  'HALDIRAMS': "Haldiram's",
  'HALDIRAM': "Haldiram's",
  'SUBWAY': 'Subway',
  'PIZZA HUT': 'Pizza Hut',
  'PIZZAHUT': 'Pizza Hut',
  'BURGER KING': 'Burger King',
  'BASKIN ROBBINS': 'Baskin-Robbins',
  'BATA': 'Bata',
  'ADIDAS': 'Adidas',
  'NIKE': 'Nike',
  'PUMA': 'Puma',
  'APOLLO PHARMACY': 'Apollo Pharmacy',
  'MEDPLUS': 'MedPlus',
  'NETMEDS': 'Netmeds',
  'CIPLA': 'Cipla',
  'INDIGO': 'IndiGo',
  'AIR INDIA': 'Air India',
  'IRCTC': 'IRCTC',
  'OLA': 'Ola',
  'UBER': 'Uber',
  'RAPIDO': 'Rapido',
};

// ─── Types ─────────────────────────────────────────────────────────────────

export interface MerchantProfile {
  normalizedName: string;
  aliases:        string[];
  category:       string | null;
  paymentMethod:  string | null;
  accountType:    string | null;
  visitCount:     number;
  lastSeenAt:     Date;
  isRecurring:    boolean;
}

// ─── MerchantIntelligenceService ───────────────────────────────────────────

/**
 * Single Responsibility: normalize merchant names and manage merchant profiles.
 *
 * - Rule-based normalization (regex patterns + brand map)
 * - In-memory LRU-style cache for hot merchants
 * - Persistent profiles in merchant_profiles table
 * - Detects recurring merchants (≥3 visits)
 */
export class MerchantIntelligenceService {
  private cache: Map<string, MerchantProfile> = new Map();
  private static readonly MAX_CACHE  = 500;
  private static readonly RECURRING_THRESHOLD = 3;

  // ── Normalization ──────────────────────────────────────────────────────────

  /**
   * Normalize a raw merchant name from a receipt to a clean brand name.
   * Example: "DMART #104 NAVI MUMBAI" → "DMart"
   */
  normalize(rawName: string): string {
    if (!rawName || rawName.trim() === '') return 'Unknown Merchant';

    let name = rawName.trim().toUpperCase();

    // Check brand map first (exact or partial match on uppercased name)
    for (const [raw, clean] of Object.entries(BRAND_MAP)) {
      if (name.startsWith(raw.toUpperCase())) {
        return clean;
      }
    }

    // Apply strip patterns
    for (const pattern of STRIP_PATTERNS) {
      name = name.replace(pattern, '');
    }

    name = name.trim().replace(/\s+/g, ' ');

    // Check brand map again on stripped name
    const upperStripped = name.toUpperCase();
    if (BRAND_MAP[upperStripped]) {
      return BRAND_MAP[upperStripped];
    }

    // Title-case
    return name
      .replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .trim();
  }

  // ── Profile Management ────────────────────────────────────────────────────

  /** Load merchant profile from cache → DB fallback */
  async getProfile(userId: string, normalizedName: string): Promise<MerchantProfile | null> {
    const cacheKey = `${userId}:${normalizedName.toLowerCase()}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      const row = await prisma.merchantProfile.findUnique({
        where: { userId_normalizedName: { userId, normalizedName } },
      });

      if (row) {
        const profile: MerchantProfile = {
          normalizedName: row.normalizedName,
          aliases:        row.aliases,
          category:       row.category,
          paymentMethod:  row.paymentMethod,
          accountType:    row.accountType,
          visitCount:     row.visitCount,
          lastSeenAt:     row.lastSeenAt,
          isRecurring:    row.isRecurring,
        };
        this.setCache(cacheKey, profile);
        return profile;
      }
    } catch (err: any) {
      console.warn('[MerchantIntelligence] Profile lookup error:', err.message);
    }

    return null;
  }

  /**
   * Record a merchant visit and optionally update learned fields.
   * Creates the profile if it doesn't exist yet.
   */
  async recordVisit(
    userId:        string,
    rawName:       string,
    normalizedName: string,
    updates: {
      category?:     string;
      paymentMethod?: string;
      accountType?:  string;
    } = {}
  ): Promise<MerchantProfile> {
    try {
      const row = await prisma.merchantProfile.upsert({
        where:  { userId_normalizedName: { userId, normalizedName } },
        update: {
          visitCount:    { increment: 1 },
          lastSeenAt:    new Date(),
          isRecurring:   undefined, // computed below
          ...(updates.category     && { category:     updates.category }),
          ...(updates.paymentMethod && { paymentMethod: updates.paymentMethod }),
          ...(updates.accountType  && { accountType:  updates.accountType }),
          // Add raw name as alias if not already present
          aliases: { push: rawName !== normalizedName ? rawName : [] },
        },
        create: {
          userId,
          normalizedName,
          aliases:       rawName !== normalizedName ? [rawName] : [],
          category:      updates.category     || null,
          paymentMethod: updates.paymentMethod || null,
          accountType:   updates.accountType  || null,
          visitCount:    1,
          lastSeenAt:    new Date(),
          isRecurring:   false,
        },
      });

      // Update recurring flag if threshold reached
      if (row.visitCount >= MerchantIntelligenceService.RECURRING_THRESHOLD && !row.isRecurring) {
        await prisma.merchantProfile.update({
          where:  { id: row.id },
          data:   { isRecurring: true },
        });
        row.isRecurring = true;
      }

      const profile: MerchantProfile = {
        normalizedName: row.normalizedName,
        aliases:        row.aliases,
        category:       row.category,
        paymentMethod:  row.paymentMethod,
        accountType:    row.accountType,
        visitCount:     row.visitCount,
        lastSeenAt:     row.lastSeenAt,
        isRecurring:    row.isRecurring,
      };

      // Update cache
      const cacheKey = `${userId}:${normalizedName.toLowerCase()}`;
      this.setCache(cacheKey, profile);

      console.log(`[MerchantIntelligence] ✅ Visit recorded — "${normalizedName}" (visit #${row.visitCount}, recurring: ${row.isRecurring})`);
      return profile;

    } catch (err: any) {
      console.warn('[MerchantIntelligence] recordVisit error:', err.message);
      return {
        normalizedName,
        aliases:      [],
        category:     updates.category || null,
        paymentMethod: updates.paymentMethod || null,
        accountType:  updates.accountType || null,
        visitCount:   1,
        lastSeenAt:   new Date(),
        isRecurring:  false,
      };
    }
  }

  /** Apply user corrections to an existing merchant profile */
  async applyCorrections(
    userId:         string,
    normalizedName: string,
    corrections: {
      category?:     string;
      paymentMethod?: string;
      accountType?:  string;
    }
  ): Promise<void> {
    try {
      await prisma.merchantProfile.updateMany({
        where: { userId, normalizedName },
        data: {
          ...(corrections.category      && { category:      corrections.category }),
          ...(corrections.paymentMethod && { paymentMethod: corrections.paymentMethod }),
          ...(corrections.accountType   && { accountType:   corrections.accountType }),
        },
      });
      // Invalidate cache
      const cacheKey = `${userId}:${normalizedName.toLowerCase()}`;
      this.cache.delete(cacheKey);
    } catch (err: any) {
      console.warn('[MerchantIntelligence] applyCorrections error:', err.message);
    }
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private setCache(key: string, profile: MerchantProfile): void {
    if (this.cache.size >= MerchantIntelligenceService.MAX_CACHE) {
      // Evict oldest entry (first key in insertion order)
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }
    this.cache.set(key, profile);
  }
}

export const merchantIntelligenceService = new MerchantIntelligenceService();
