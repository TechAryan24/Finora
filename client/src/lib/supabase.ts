import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase URL or Anon Key is missing! Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your client/.env file."
  )
}

/**
 * Singleton Supabase Client Instance for React Frontend
 */
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key",
  {
    auth: {
      persistSession: true, // Automatically persist authentication session in localStorage
      autoRefreshToken: true, // Automatically refresh access token before it expires
      detectSessionInUrl: true, // Automatically detect OAuth redirect codes & access tokens in URL hash
    },
  }
)
