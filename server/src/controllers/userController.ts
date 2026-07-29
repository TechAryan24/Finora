import { Request, Response } from "express"
import { userService } from "../services/userService"
import { supabaseAdmin } from "../auth/supabaseServerClient"
import { notificationService } from "../services/notification.service"

export const userController = {
  /**
   * GET /api/user/profile
   * Returns current user profile and user preferences
   */
  async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      const user = await userService.getUserWithPreferences(userId)
      if (!user) {
        return res.status(404).json({ error: "Not Found", message: "User profile not found" })
      }

      return res.status(200).json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name || "",
          phone: user.phone || "",
          avatarUrl: user.avatarUrl || "",
          currency: user.currency || "₹",
          timeZone: user.timeZone || "IST / UTC+05:30",
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          preferences: user.preference || {
            theme: "system",
            accentColor: "purple",
            enableCopilot: true,
            enableVoiceLogging: true,
            enableForecast: true,
            enableHealthScore: true,
            aiResponseStyle: "balanced",
            budgetAlerts: true,
            weeklySummary: true,
            largeExpenseAlerts: true,
            monthlyAIReport: false,
          },
        },
      })
    } catch (err: any) {
      console.error("Error in getProfile:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * PATCH /api/user/profile
   * Updates name, phone, currency, timeZone
   */
  async updateProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      const { name, phone, currency, timeZone } = req.body

      const updatedUser = await userService.updateProfile(userId, { name, phone, currency, timeZone })

      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser,
      })
    } catch (err: any) {
      console.error("Error in updateProfile:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * PATCH /api/user/preferences
   * Batch update preferences
   */
  async updatePreferences(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      const updatedPreferences = await userService.updatePreferences(userId, req.body)

      return res.status(200).json({
        success: true,
        message: "Preferences updated successfully",
        preferences: updatedPreferences,
      })
    } catch (err: any) {
      console.error("Error in updatePreferences:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * PATCH /api/user/avatar
   * Updates user avatar URL
   */
  async updateAvatar(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      const { avatarUrl } = req.body
      if (typeof avatarUrl !== "string") {
        return res.status(400).json({ error: "Bad Request", message: "avatarUrl is required" })
      }

      const updatedUser = await userService.updateAvatar(userId, avatarUrl)

      return res.status(200).json({
        success: true,
        message: "Avatar updated successfully",
        avatarUrl: updatedUser.avatarUrl,
      })
    } catch (err: any) {
      console.error("Error in updateAvatar:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * PATCH /api/user/theme
   * Updates theme (light/dark/system) and accentColor (purple/blue/emerald)
   */
  async updateTheme(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      const { theme, accentColor } = req.body

      const updatedPreferences = await userService.updateTheme(userId, { theme, accentColor })

      return res.status(200).json({
        success: true,
        message: "Theme preferences updated",
        theme: updatedPreferences.theme,
        accentColor: updatedPreferences.accentColor,
      })
    } catch (err: any) {
      console.error("Error in updateTheme:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * PATCH /api/user/notifications
   * Updates notification toggles
   */
  async updateNotifications(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      const { budgetAlerts, weeklySummary, largeExpenseAlerts, monthlyAIReport } = req.body

      const updatedPreferences = await userService.updateNotifications(userId, {
        budgetAlerts,
        weeklySummary,
        largeExpenseAlerts,
        monthlyAIReport,
      })

      return res.status(200).json({
        success: true,
        message: "Notification preferences updated",
        notifications: {
          budgetAlerts: updatedPreferences.budgetAlerts,
          weeklySummary: updatedPreferences.weeklySummary,
          largeExpenseAlerts: updatedPreferences.largeExpenseAlerts,
          monthlyAIReport: updatedPreferences.monthlyAIReport,
        },
      })
    } catch (err: any) {
      console.error("Error in updateNotifications:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * PATCH /api/user/ai-preferences
   * Updates AI toggles and AI response style
   */
  async updateAiPreferences(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      const { enableCopilot, enableVoiceLogging, enableForecast, enableHealthScore, aiResponseStyle } = req.body

      const updatedPreferences = await userService.updateAiPreferences(userId, {
        enableCopilot,
        enableVoiceLogging,
        enableForecast,
        enableHealthScore,
        aiResponseStyle,
      })

      return res.status(200).json({
        success: true,
        message: "AI preferences updated",
        aiPreferences: {
          enableCopilot: updatedPreferences.enableCopilot,
          enableVoiceLogging: updatedPreferences.enableVoiceLogging,
          enableForecast: updatedPreferences.enableForecast,
          enableHealthScore: updatedPreferences.enableHealthScore,
          aiResponseStyle: updatedPreferences.aiResponseStyle,
        },
      })
    } catch (err: any) {
      console.error("Error in updateAiPreferences:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * GET /api/user/sessions
   * Returns active sessions details for the current user
   */
  async getSessions(req: Request, res: Response) {
    try {
      const user = req.user
      const ip = req.ip || req.socket.remoteAddress || "127.0.0.1"
      const userAgent = req.get("user-agent") || "Unknown Browser / Device"

      return res.status(200).json({
        success: true,
        sessions: [
          {
            id: "current-session",
            device: userAgent.includes("Windows")
              ? "Windows PC"
              : userAgent.includes("Mac")
              ? "Macintosh"
              : userAgent.includes("Mobile")
              ? "Mobile Device"
              : "Web Browser",
            browser: userAgent,
            ipAddress: ip,
            isCurrent: true,
            lastActive: new Date().toISOString(),
          },
        ],
      })
    } catch (err: any) {
      console.error("Error in getSessions:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * DELETE /api/user/sessions
   * Sign out / invalidate sessions on all devices
   */
  async logoutAllSessions(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      // Call Supabase Admin SignOut to revoke user's refresh tokens globally
      if (supabaseAdmin?.auth?.admin) {
        await supabaseAdmin.auth.admin.signOut(userId, "global")
      }

      return res.status(200).json({
        success: true,
        message: "Successfully logged out from all active sessions and devices.",
      })
    } catch (err: any) {
      console.error("Error in logoutAllSessions:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * DELETE /api/user/account
   * Deletes user account permanently from database and Supabase Auth
   */
  async deleteAccount(req: Request, res: Response) {
    try {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized", message: "User session not found" })
      }

      // 1. Delete user record in PostgreSQL
      await userService.deleteUser(userId)

      // 2. Delete user in Supabase Auth via admin client
      if (supabaseAdmin?.auth?.admin) {
        await supabaseAdmin.auth.admin.deleteUser(userId)
      }

      return res.status(200).json({
        success: true,
        message: "Account permanently deleted.",
      })
    } catch (err: any) {
      console.error("Error in deleteAccount:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },
}
