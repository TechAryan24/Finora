// @ts-nocheck
import { useState } from "react"
import { Link } from "react-router-dom"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { 
  Bot, 
  ArrowRight, 
  Mail, 
  TrendingUp, 
  CheckCircle2, 
  ChevronDown,
  ArrowLeft
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { PageTransition } from "@/components/layout/PageTransition"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
})

export default function ForgotPassword() {
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const { toast } = useToast()

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) {
        toast({
          title: "Password Reset Failed",
          description: error.message,
          variant: "destructive",
        })
      } else {
        setEmailSent(true)
        toast({
          title: "Reset Email Sent",
          description: "Check your email inbox for password reset instructions.",
        })
      }
    } catch (err: any) {
      toast({
        title: "An error occurred",
        description: err.message || "Unable to send reset email.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition className="flex min-h-screen w-full bg-[#FAFAFE] dark:bg-background overflow-hidden font-sans">
      
      {/* LEFT SIDE: Glowing AI Visual & Testimonial Hero Banner */}
      <div className="relative hidden w-1/2 flex-col bg-[#0C061E] p-12 text-white lg:flex justify-between overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0C061E] via-[#150933] to-[#200B4D] z-0" />
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-purple-600/20 blur-[130px] rounded-full pointer-events-none z-0" />

        <Link to="/" className="relative z-20 flex items-center gap-3 hover:opacity-90 transition-opacity w-max">
          <div className="bg-[#635BFF] p-2.5 rounded-xl shadow-lg shadow-[#635BFF]/30 flex items-center justify-center">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-white">AI Finance</span>
        </Link>

        {/* Center Mockup Visual */}
        <div className="relative z-20 my-auto flex items-center justify-center py-6">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl w-[320px] flex flex-col gap-3 transform -rotate-2">
            <span className="text-xs font-bold text-purple-200/80">Security & Recovery</span>
            <p className="text-2xl font-extrabold text-white">Account Recovery</p>
            <p className="text-xs text-purple-200/70">Reset credentials safely with encrypted single-use confirmation tokens.</p>
          </div>
        </div>

        {/* Testimonial */}
        <div className="relative z-20 max-w-lg space-y-4">
          <div className="text-purple-400 font-serif text-5xl leading-none select-none">“</div>
          <p className="text-lg font-medium text-purple-100">
            Account recovery is instantaneous and secure. I regained access within seconds.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <img className="h-10 w-10 rounded-full border-2 border-purple-400/40 object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="Marcus Vance" />
            <div className="flex flex-col">
              <span className="font-bold text-white text-sm">Marcus Vance</span>
              <span className="text-purple-300/80 text-xs font-semibold flex items-center gap-1">
                Verified User <CheckCircle2 className="h-3.5 w-3.5 fill-[#635BFF] text-white" />
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* RIGHT SIDE: Auth Form Container */}
      <div className="flex flex-1 flex-col items-center justify-between p-6 md:p-12 relative bg-[#FAFAFE] dark:bg-background">
        
        <div className="w-full flex justify-end">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-[420px] flex flex-col space-y-6 my-auto">
          
          <div className="flex flex-col space-y-3 text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D2FF] bg-[#F0EEFF] dark:bg-primary/10 px-3.5 py-1 w-max">
              <span className="text-xs">🔑</span>
              <span className="text-xs font-extrabold text-[#635BFF]">Reset Password</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Forgot password?
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground font-medium">
              Enter your email address and we'll send you instructions to reset your password.
            </p>
          </div>

          {emailSent ? (
            <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 p-5 rounded-2xl flex flex-col gap-3 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-sm font-extrabold text-emerald-900 dark:text-emerald-300">Email Sent Successfully</h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                Check your inbox for a link to reset your password.
              </p>
              <Link to="/login" className="mt-2 text-xs font-bold text-[#635BFF] hover:underline flex items-center justify-center gap-1">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </Link>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-xs text-slate-700 dark:text-foreground">Email</FormLabel>
                      <FormControl>
                        <div className="relative flex items-center">
                          <Mail className="absolute left-3.5 h-4 w-4 text-slate-400" />
                          <Input 
                            placeholder="m@example.com" 
                            className="h-11 pl-10 bg-white dark:bg-card border-slate-200 dark:border-border focus-visible:ring-[#635BFF] rounded-xl text-sm font-medium" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full h-12 text-sm font-bold shadow-lg shadow-[#635BFF]/30 hover:shadow-[#635BFF]/40 transition-all mt-2 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#7C3AED] hover:from-[#5249E0] hover:to-[#6D28D9] text-white flex items-center justify-center gap-2"
                >
                  {loading ? "Sending link..." : "Send Reset Link"} <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </Form>
          )}

          <div className="text-center text-xs font-medium text-slate-500 dark:text-muted-foreground pt-2">
            Remembered your password?{" "}
            <Link to="/login" className="font-bold text-[#635BFF] hover:underline">
              Sign in
            </Link>
          </div>

        </div>

        <div></div>

      </div>

    </PageTransition>
  )
}
