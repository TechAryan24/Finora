import { supabase } from "@/lib/supabase"
import type { User, Session, AuthResponse, Provider } from "@supabase/supabase-js"

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  fullName: string
}

/**
 * Reusable Authentication Service Layer
 * Abstracts Supabase SDK calls away from UI components for clean separation of concerns.
 */
export const authService = {
  /**
   * Log in user using Email and Password credentials
   */
  async loginWithEmail({ email, password }: LoginCredentials): Promise<AuthResponse> {
    const response = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (response.error) {
      throw new Error(response.error.message)
    }
    return response
  },

  /**
   * Register a new user with Email, Password, and custom user metadata
   */
  async registerWithEmail({ email, password, fullName }: RegisterCredentials): Promise<AuthResponse> {
    const response = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          name: fullName,
        },
      },
    })
    if (response.error) {
      throw new Error(response.error.message)
    }
    return response
  },

  /**
   * Initiate Google OAuth 2.0 PKCE flow
   */
  async loginWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google" as Provider,
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })
    if (error) {
      throw new Error(error.message)
    }
    return data
  },

  /**
   * Request password reset link for forgotten password
   */
  async resetPassword(email: string) {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) {
      throw new Error(error.message)
    }
    return data
  },

  /**
   * Sign out the currently authenticated user
   */
  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut()
    if (error) {
      throw new Error(error.message)
    }
  },

  /**
   * Retrieve the active authentication session from Supabase/localStorage
   */
  async getCurrentSession(): Promise<Session | null> {
    const { data, error } = await supabase.auth.getSession()
    if (error) {
      throw new Error(error.message)
    }
    return data.session
  },

  /**
   * Retrieve the currently authenticated user details
   */
  async getCurrentUser(): Promise<User | null> {
    const { data, error } = await supabase.auth.getUser()
    if (error) {
      throw new Error(error.message)
    }
    return data.user
  },
}
