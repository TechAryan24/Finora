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

    // Auto-provision initial accounts ONLY for brand-new user registration (not on existing user re-sync)
    if (!existingUser) {
      const accountCount = await prisma.account.count({ where: { userId: user.id } });
      if (accountCount === 0) {
        console.log(`Auto-provisioning initial financial accounts for new user ${user.email} (${user.id})...`);
        await prisma.account.create({
          data: {
            userId: user.id,
            name: "HDFC Savings Account",
            type: "SAVINGS",
            currency: "INR",
            openingBalance: 5000 / BASE_RATE,
            currentBalance: 8500 / BASE_RATE,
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
            currentBalance: -450 / BASE_RATE,
            isDefault: false,
          },
        });

        // Provision initial monthly budget for current month
        const now = new Date();
        const m = now.getMonth() + 1;
        const y = now.getFullYear();

        const mb = await prisma.monthlyBudget.create({
          data: {
            userId: user.id,
            month: m,
            year: y,
            name: `Monthly Budget ${m}/${y}`,
            totalAmount: 8000 / BASE_RATE,
          },
        });

        await prisma.categoryBudget.createMany({
          data: [
            { budgetId: mb.id, category: "Food & Dining", limit: 2000 / BASE_RATE },
            { budgetId: mb.id, category: "Groceries", limit: 2000 / BASE_RATE },
            { budgetId: mb.id, category: "Transportation", limit: 1000 / BASE_RATE },
            { budgetId: mb.id, category: "Bills & Utilities", limit: 1500 / BASE_RATE },
            { budgetId: mb.id, category: "Shopping", limit: 1000 / BASE_RATE },
            { budgetId: mb.id, category: "Entertainment", limit: 500 / BASE_RATE },
          ],
        });
      }
    }

    return user;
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
   * Update User Avatar
   */
  async updateAvatar(id: string, avatarUrl: string) {
    return prisma.user.update({
      where: { id },
      data: { avatarUrl },
      include: { preference: true },
    })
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
