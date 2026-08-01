import { Request, Response } from "express"
import { supabaseServer, supabaseAdmin } from "../auth/supabaseServerClient"
import { userService } from "../services/userService"

export const authController = {
  /**
   * GET /api/auth/me
   * Returns current authenticated user's profile and roles from PostgreSQL
   */
  async getCurrentUser(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Unauthorized" })
      }

      return res.status(200).json({
        user: {
          id: req.user.id,
          email: req.user.email,
          name: req.user.name,
          avatarUrl: req.user.avatarUrl,
          currency: req.user.currency || "₹",
          timeZone: req.user.timeZone || "IST / UTC+05:30",
          role: req.user.role,
          isEmailVerified: req.user.isEmailVerified,
          createdAt: req.user.createdAt,
          updatedAt: req.user.updatedAt,
        },
      })
    } catch (err: any) {
      return res.status(500).json({ error: err.message })
    }
  },

  /**
   * POST /api/auth/register
   * Registers user with Supabase Auth and provisions database profile
   */
  async register(req: Request, res: Response) {
    try {
      const { email, password, name } = req.body

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." })
      }

      // 1. Create user in Supabase Auth
      const { data, error } = await supabaseServer.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name, name },
        },
      })

      if (error) {
        return res.status(400).json({ error: error.message })
      }

      if (!data.user) {
        return res.status(400).json({ error: "Registration failed." })
      }

      // 2. Sync to PostgreSQL via Prisma
      const dbUser = await userService.upsertUser({
        id: data.user.id,
        email: data.user.email!,
        name: name || data.user.email!.split("@")[0],
        isEmailVerified: !!data.user.email_confirmed_at,
      })

      return res.status(201).json({
        message: "Registration successful",
        user: dbUser,
        session: data.session,
      })
    } catch (err: any) {
      return res.status(500).json({ error: err.message })
    }
  },

  /**
   * POST /api/auth/login
   * Authenticates user via Supabase Auth
   */
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." })
      }

      const { data, error } = await supabaseServer.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return res.status(401).json({ error: error.message })
      }

      // Sync user to PostgreSQL
      const dbUser = await userService.upsertUser({
        id: data.user.id,
        email: data.user.email!,
        name: data.user.user_metadata?.full_name || data.user.email!.split("@")[0],
        avatarUrl: data.user.user_metadata?.avatar_url,
        isEmailVerified: !!data.user.email_confirmed_at,
      })

      return res.status(200).json({
        message: "Login successful",
        user: dbUser,
        session: data.session,
      })
    } catch (err: any) {
      return res.status(500).json({ error: err.message })
    }
  },

  /**
   * POST /api/auth/logout
   * Invalidates active session
   */
  async logout(req: Request, res: Response) {
    try {
      if (req.token) {
        await supabaseServer.auth.admin.signOut(req.token)
      }
      return res.status(200).json({ message: "Successfully logged out." })
    } catch (err: any) {
      return res.status(500).json({ error: err.message })
    }
  },

  /**
   * POST /api/auth/change-password
   * Updates authenticated user's password in Supabase Auth
   */
  async changePassword(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Unauthorized" })
      }

      const { newPassword } = req.body
      if (!newPassword || typeof newPassword !== "string" || newPassword.trim().length < 6) {
        return res.status(400).json({ error: "New password must be at least 6 characters long." })
      }

      // Update password using Supabase Admin Client
      const { error } = await supabaseAdmin.auth.admin.updateUserById(req.user.id, {
        password: newPassword,
      })

      if (error) {
        return res.status(400).json({ error: error.message })
      }

      return res.status(200).json({
        success: true,
        message: "Password updated successfully!",
      })
    } catch (err: any) {
      return res.status(500).json({ error: err.message || "Failed to update password." })
    }
  },
}
