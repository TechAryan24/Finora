// @ts-nocheck
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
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
  Lock, 
  Eye, 
  EyeOff, 
  CheckCircle2 
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { PageTransition } from "@/components/layout/PageTransition"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"

const formSchema = z.object({
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  confirmPassword: z.string().min(6, { message: "Confirm password must be at least 6 characters." }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
})

export default function ResetPassword() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      })

      if (error) {
        toast({
          title: "Update Failed",
          description: error.message,
          variant: "destructive",
        })
      } else {
        toast({
          title: "Password Updated!",
          description: "Your password has been successfully reset. Please log in with your new password.",
        })
        navigate("/login")
      }
    } catch (err: any) {
      toast({
        title: "An error occurred",
        description: err.message || "Unable to reset password.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition className="flex min-h-screen w-full bg-[#FAFAFE] dark:bg-background overflow-hidden font-sans">
      
      {/* LEFT SIDE: Glowing AI Visual */}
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
            <span className="text-xs font-bold text-purple-200/80">Security Update</span>
            <p className="text-2xl font-extrabold text-white">Set New Password</p>
            <p className="text-xs text-purple-200/70">Create a strong new password to protect your account data.</p>
          </div>
        </div>

        {/* Testimonial */}
        <div className="relative z-20 max-w-lg space-y-4">
          <div className="text-purple-400 font-serif text-5xl leading-none select-none">“</div>
          <p className="text-lg font-medium text-purple-100">
            End-to-end encrypted password updates ensure your credentials remain private.
          </p>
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
              <span className="text-xs">🔒</span>
              <span className="text-xs font-extrabold text-[#635BFF]">New Password</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Reset your password
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground font-medium">
              Enter your new password below to update your account credentials.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-xs text-slate-700 dark:text-foreground">New Password</FormLabel>
                    <FormControl>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
                        <Input 
                          type={showPassword ? "text" : "password"} 
                          placeholder="••••••••" 
                          className="h-11 pl-10 pr-10 bg-white dark:bg-card border-slate-200 dark:border-border focus-visible:ring-[#635BFF] rounded-xl text-sm font-medium" 
                          {...field} 
                        />
                        <button 
                          type="button" 
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-xs text-slate-700 dark:text-foreground">Confirm New Password</FormLabel>
                    <FormControl>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
                        <Input 
                          type={showPassword ? "text" : "password"} 
                          placeholder="••••••••" 
                          className="h-11 pl-10 pr-10 bg-white dark:bg-card border-slate-200 dark:border-border focus-visible:ring-[#635BFF] rounded-xl text-sm font-medium" 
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
                {loading ? "Updating..." : "Update Password"} <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </Form>

          <div className="text-center text-xs font-medium text-slate-500 dark:text-muted-foreground pt-2">
            Remembered password?{" "}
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
