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
    let token: string | undefined = undefined;
    let supabaseUser: any = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const parts = authHeader.split(" ");
      if (parts.length > 1 && parts[1] && parts[1] !== "null" && parts[1] !== "undefined") {
        token = parts[1];
        const { data, error } = await supabaseServer.auth.getUser(token);
        if (!error && data?.user) {
          supabaseUser = data.user;
        }
      }
    }

    // Dev mode fallback to primary database user if JWT token missing or invalid
    if (!supabaseUser && process.env.NODE_ENV === "development") {
      const primaryUser = await userService.findPrimaryUserForDev();
      if (primaryUser) {
        req.user = primaryUser as any;
        req.token = token || "dev-token";
        return next();
      }
    }

    if (!supabaseUser) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid, missing, or expired access token.",
      });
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
    req.token = token || "dev-token"

    next()
  } catch (err: any) {
    console.error("JWT Authentication Error:", err)
    return res.status(500).json({
      error: "Internal Server Error",
      message: err.message || "Failed to authenticate request.",
    })
  }
}
