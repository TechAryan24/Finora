import { prisma } from "../prisma/client"
import { Role } from "../middleware/roleMiddleware"

export interface CreateUserData {
  id: string
  email: string
  name?: string
  avatarUrl?: string
  phone?: string
  currency?: string
  timeZone?: string
  role?: Role
  isEmailVerified?: boolean
}

// Default base conversion divisor (USD base unit mapping)
const BASE_RATE = 86.4;

export const userService = {
  /**
   * Find a user by their Supabase UUID (`auth.users.id`)
   */
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { preference: true },
    })
  },

  /**
   * Find a user by email
   */
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { preference: true },
    })
  },

  /**
   * JIT (Just-In-Time) User Provisioning / Sync
   * Creates or updates the PostgreSQL `users` profile when a user logs in via Supabase Auth.
   */
  async upsertUser(data: CreateUserData) {
    // Check if user already exists BEFORE upserting
    const existingUser = await prisma.user.findUnique({
      where: { id: data.id },
    });

    const user = await prisma.user.upsert({
      where: { id: data.id },
      update: {
        email: data.email,
        name: data.name ?? undefined,
        avatarUrl: data.avatarUrl ?? undefined,
        isEmailVerified: data.isEmailVerified ?? undefined,
      },
      create: {
        id: data.id,
        email: data.email,
        name: data.name ?? data.email.split("@")[0],
        avatarUrl: data.avatarUrl ?? null,
        role: data.role ?? "USER",
        isEmailVerified: data.isEmailVerified ?? false,
        preference: {
          create: {},
        },
      },
      include: {
        preference: true,
      },
    });

    // Auto-provision initial accounts for any user with 0 accounts
    const accountCount = await prisma.account.count({ where: { userId: user.id } });
    if (accountCount === 0) {
      console.log(`Auto-provisioning initial financial accounts & transactions for user ${user.email} (${user.id})...`);
      const hdfc = await prisma.account.create({
        data: {
          userId: user.id,
          name: "HDFC Savings Account",
          type: "SAVINGS",
          currency: "INR",
          openingBalance: 50000,
          currentBalance: 73927.95,
          isDefault: true,
        },
      });

      await prisma.account.create({
        data: {
          userId: user.id,
          name: "ICICI Credit Card",
          type: "CREDIT_CARD",
          currency: "INR",
          openingBalance: 0,
          currentBalance: -4500,
          isDefault: false,
        },
      });

      // Provision initial seed transactions
      const now = new Date();
      await prisma.transaction.createMany({
        data: [
          {
            accountId: hdfc.id,
            amount: 35000,
            type: "INCOME",
            category: "Salary & Income",
            merchant: "TCS",
            description: "Monthly salary",
            date: new Date(now.getTime() - 2 * 86400000),
            paymentMethod: "Net Banking",
            status: "COMPLETED",
          },
          {
            accountId: hdfc.id,
            amount: 3500,
            type: "EXPENSE",
            category: "Groceries",
            merchant: "Dmart",
            description: "Buying essential groceries",
            date: new Date(now.getTime() - 2 * 86400000),
            paymentMethod: "Debit Card",
            status: "COMPLETED",
          },
          {
            accountId: hdfc.id,
            amount: 2000,
            type: "EXPENSE",
            category: "Entertainment",
            merchant: "Netflix",
            description: "3 month Netflix subscription",
            date: new Date(now.getTime() - 2 * 86400000),
            paymentMethod: "Credit Card",
            status: "COMPLETED",
          },
          {
            accountId: hdfc.id,
            amount: 500,
            type: "EXPENSE",
            category: "Food & Dining",
            merchant: "Dominos",
            description: "Pizza party",
            date: new Date(now.getTime() - 1 * 86400000),
            paymentMethod: "UPI",
            status: "COMPLETED",
          },
          {
            accountId: hdfc.id,
            amount: 5000,
            type: "EXPENSE",
            category: "Health & Medical",
            merchant: "Apollo Hospital",
            description: "Monthly routine checkup",
            date: now,
            paymentMethod: "Credit Card",
            status: "COMPLETED",
          },
        ],
      });

      // Provision initial monthly budget for current month
      const m = now.getMonth() + 1;
      const y = now.getFullYear();

      const mb = await prisma.monthlyBudget.create({
        data: {
          userId: user.id,
          month: m,
          year: y,
          name: `Monthly Budget ${m}/${y}`,
          totalAmount: 80000,
        },
      });

      await prisma.categoryBudget.createMany({
        data: [
          { budgetId: mb.id, category: "Food & Dining", limit: 20000 },
          { budgetId: mb.id, category: "Groceries", limit: 20000 },
          { budgetId: mb.id, category: "Transportation", limit: 10000 },
          { budgetId: mb.id, category: "Bills & Utilities", limit: 15000 },
          { budgetId: mb.id, category: "Shopping", limit: 10000 },
          { budgetId: mb.id, category: "Entertainment", limit: 5000 },
        ],
      });
    }

    return user;
  },

  /**
   * Find primary user for development fallback
   */
  async findPrimaryUserForDev() {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      include: { preference: true },
    });
    if (users.length === 0) return null;
    // Prefer user with accounts/transactions
    const withAccounts = await prisma.user.findFirst({
      where: { accounts: { some: {} } },
      include: { preference: true },
    });
    return withAccounts || users[0];
  },

  /**
   * Fetch full user profile along with user preferences. Ensures default preferences exist.
   */
  async getUserWithPreferences(id: string) {
    let user = await prisma.user.findUnique({
      where: { id },
      include: { preference: true },
    })

    if (user && !user.preference) {
      const preference = await prisma.userPreference.create({
        data: { userId: id },
      })
      user = { ...user, preference }
    }

    return user
  },

  /**
   * Update User Profile Information
   */
  async updateProfile(id: string, data: { name?: string; phone?: string; currency?: string; timeZone?: string }) {
    return prisma.user.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.currency !== undefined && { currency: data.currency }),
        ...(data.timeZone !== undefined && { timeZone: data.timeZone }),
      },
      include: { preference: true },
    })
  },

  /**
   * Update User Avatar in Database
   */
  async updateAvatar(id: string, avatarUrl: string) {
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { avatarUrl },
      include: { preference: true },
    })

    // Ensure user_preferences row exists and is in sync
    await prisma.userPreference.upsert({
      where: { userId: id },
      update: {},
      create: { userId: id },
    })

    return updatedUser
  },

  /**
   * Upsert or Update User Preferences
   */
  async updatePreferences(userId: string, data: Record<string, any>) {
    return prisma.userPreference.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        ...data,
      },
    })
  },

  /**
   * Update Theme & Accent Color Preferences
   */
  async updateTheme(userId: string, data: { theme?: string; accentColor?: string }) {
    return this.updatePreferences(userId, data)
  },

  /**
   * Update Notification Preferences
   */
  async updateNotifications(userId: string, data: {
    budgetAlerts?: boolean
    weeklySummary?: boolean
    largeExpenseAlerts?: boolean
    monthlyAIReport?: boolean
  }) {
    return this.updatePreferences(userId, data)
  },

  /**
   * Update AI Preferences & Response Style
   */
  async updateAiPreferences(userId: string, data: {
    enableCopilot?: boolean
    enableVoiceLogging?: boolean
    enableForecast?: boolean
    enableHealthScore?: boolean
    aiResponseStyle?: string
  }) {
    return this.updatePreferences(userId, data)
  },

  /**
   * Update a user's role (ADMIN / USER)
   */
  async updateRole(id: string, role: Role) {
    return prisma.user.update({
      where: { id },
      data: { role },
    })
  },

  /**
   * Delete User Profile & Cascade Preferences
   */
  async deleteUser(id: string) {
    return prisma.user.delete({
      where: { id },
    })
  },
}
