import crypto from 'crypto';

interface CacheEntry {
  response: string;
  expiresAt: number;
}

export class AICacheManager {
  private cache: Map<string, CacheEntry> = new Map();
  private defaultTTLMs: number = 5 * 60 * 1000; // 5 minutes default TTL
  private maxEntries: number = 200;
  private static instance: AICacheManager;

  private constructor() {
    // Periodic cleanup every 2 minutes
    setInterval(() => this.cleanup(), 2 * 60 * 1000);
  }

  public static getInstance(): AICacheManager {
    if (!AICacheManager.instance) {
      AICacheManager.instance = new AICacheManager();
    }
    return AICacheManager.instance;
  }

  private hashKey(prompt: string, label?: string): string {
    const raw = `${label || 'gen'}:${prompt.trim()}`;
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  public get(prompt: string, label?: string): string | null {
    const key = this.hashKey(prompt, label);
    const entry = this.cache.get(key);

    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    console.log(`[AICache] ⚡ Cache HIT for prompt [${label || 'gen'}] (Key: ${key.slice(0, 8)})`);
    return entry.response;
  }

  public set(prompt: string, response: string, label?: string, ttlMs?: number): void {
    if (!response || response.length < 5) return;

    if (this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }

    const key = this.hashKey(prompt, label);
    const expiresAt = Date.now() + (ttlMs || this.defaultTTLMs);
    this.cache.set(key, { response, expiresAt });
  }

  public clear(): void {
    this.cache.clear();
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }
}

export const aiCacheManager = AICacheManager.getInstance();
