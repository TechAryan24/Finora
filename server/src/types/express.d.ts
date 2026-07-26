import { User as PrismaUser } from "@prisma/client"
import { User as SupabaseUser } from "@supabase/supabase-js"

declare global {
  namespace Express {
    interface Request {
      user?: PrismaUser & { supabaseAuth?: SupabaseUser }
      token?: string
    }
  }
}
