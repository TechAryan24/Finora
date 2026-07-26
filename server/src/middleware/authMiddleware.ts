import { Request, Response, NextFunction } from "express"
import { supabaseServer } from "../auth/supabaseServerClient"
import { userService } from "../services/userService"

/**
 * Express Middleware: Verify Supabase JWT Access Token
 * Intercepts requests, validates authorization bearer tokens, and syncs user profiles in PostgreSQL.
 */
export async function authenticateJWT(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Missing or malformed Authorization header. Bearer token required.",
      })
    }

    const token = authHeader.split(" ")[1]

    // 1. Verify JWT token signature directly with Supabase Auth API
    const { data: { user: supabaseUser }, error } = await supabaseServer.auth.getUser(token)

    if (error || !supabaseUser) {
      return res.status(401).json({
        error: "Unauthorized",
        message: error?.message || "Invalid or expired access token.",
      })
    }

    // 2. Perform JIT (Just-In-Time) profile synchronization in PostgreSQL via Prisma
    const dbUser = await userService.upsertUser({
      id: supabaseUser.id,
      email: supabaseUser.email || "",
      name: supabaseUser.user_metadata?.full_name || supabaseUser.user_metadata?.name || supabaseUser.email?.split("@")[0],
      avatarUrl: supabaseUser.user_metadata?.avatar_url || null,
      isEmailVerified: !!supabaseUser.email_confirmed_at,
    })

    // 3. Attach current user profile and token to Express request
    req.user = {
      ...dbUser,
      supabaseAuth: supabaseUser,
    }
    req.token = token

    next()
  } catch (err: any) {
    console.error("JWT Authentication Error:", err)
    return res.status(500).json({
      error: "Internal Server Error",
      message: err.message || "Failed to authenticate request.",
    })
  }
}
