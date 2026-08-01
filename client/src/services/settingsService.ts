import { apiClient } from "./apiClient"
import { supabase } from "@/lib/supabase"

export interface UserProfileResponse {
  success: boolean
  user: {
    id: string
    email: string
    name: string
    phone: string
    avatarUrl: string
    currency: string
    timeZone: string
    role: string
    isEmailVerified: boolean
    createdAt: string
    updatedAt: string
    preferences: {
      theme: "light" | "dark" | "system" | string
      accentColor: "purple" | "blue" | "emerald" | string
      enableCopilot: boolean
      enableVoiceLogging: boolean
      enableForecast: boolean
      enableHealthScore: boolean
      aiResponseStyle: "short" | "balanced" | "detailed" | string
      budgetAlerts: boolean
      weeklySummary: boolean
      largeExpenseAlerts: boolean
      monthlyAIReport: boolean
    }
  }
}

export const settingsService = {
  /**
   * Fetch current user profile and preferences
   */
  async getProfile(): Promise<UserProfileResponse> {
    const response = await apiClient.get<UserProfileResponse>("/user/profile")
    return response.data
  },

  /**
   * Update Profile Details (Name, Phone, Currency, TimeZone)
   */
  async updateProfile(data: { name?: string; phone?: string; currency?: string; timeZone?: string }) {
    const response = await apiClient.patch("/user/profile", data)
    return response.data
  },

  /**
   * Update Profile Avatar URL (Database & Auth Metadata Sync)
   */
  async updateAvatar(avatarUrl: string) {
    const response = await apiClient.patch("/user/avatar", { avatarUrl })
    try {
      await supabase.auth.updateUser({ data: { avatar_url: avatarUrl } })
    } catch (err) {
      console.warn("Supabase user metadata avatar sync warning:", err)
    }
    return response.data
  },

  /**
   * Update Theme & Accent Color Preferences
   */
  async updateTheme(data: { theme?: string; accentColor?: string }) {
    const response = await apiClient.patch("/user/theme", data)
    return response.data
  },

  /**
   * Update Notification Preferences
   */
  async updateNotifications(data: {
    budgetAlerts?: boolean
    weeklySummary?: boolean
    largeExpenseAlerts?: boolean
    monthlyAIReport?: boolean
  }) {
    const response = await apiClient.patch("/user/notifications", data)
    return response.data
  },

  /**
   * Update AI Preferences
   */
  async updateAiPreferences(data: {
    enableCopilot?: boolean
    enableVoiceLogging?: boolean
    enableForecast?: boolean
    enableHealthScore?: boolean
    aiResponseStyle?: string
  }) {
    const response = await apiClient.patch("/user/ai-preferences", data)
    return response.data
  },

  /**
   * Fetch Active User Sessions
   */
  async getSessions() {
    const response = await apiClient.get("/user/sessions")
    return response.data
  },

  /**
   * Logout from all devices
   */
  async logoutAllSessions() {
    const response = await apiClient.delete("/user/sessions")
    return response.data
  },

  /**
   * Update User Password
   */
  async updatePassword(newPassword: string) {
    const response = await apiClient.post("/auth/change-password", { newPassword })
    return response.data
  },

  /**
   * Permanently Delete User Account
   */
  async deleteAccount() {
    const response = await apiClient.delete("/user/account")
    return response.data
  },
}
