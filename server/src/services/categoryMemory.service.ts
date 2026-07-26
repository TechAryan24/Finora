import { prisma } from '../prisma/client';

export class CategoryMemoryService {
  private memoryCache: Map<string, string> = new Map();

  /**
   * Get remembered category for a merchant
   */
  async getCategoryForMerchant(userId: string, merchant: string): Promise<string | null> {
    if (!merchant) return null;
    const cacheKey = `${userId}:${merchant.toLowerCase().trim()}`;

    if (this.memoryCache.has(cacheKey)) {
      return this.memoryCache.get(cacheKey)!;
    }

    try {
      // Find latest transaction for this merchant by this user
      const latest = await prisma.transaction.findFirst({
        where: {
          account: { userId },
          merchant: { equals: merchant.trim(), mode: 'insensitive' },
        },
        orderBy: { date: 'desc' },
        select: { category: true },
      });

      if (latest && latest.category) {
        this.memoryCache.set(cacheKey, latest.category);
        return latest.category;
      }
    } catch (err: any) {
      console.warn('[CategoryMemoryService] Category lookup error:', err.message || err);
    }

    return null;
  }

  /**
   * Save learned merchant category override
   */
  rememberCategory(userId: string, merchant: string, category: string): void {
    if (!merchant || !category) return;
    const cacheKey = `${userId}:${merchant.toLowerCase().trim()}`;
    this.memoryCache.set(cacheKey, category);
  }
}

export const categoryMemoryService = new CategoryMemoryService();
