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
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Bot, 
  ArrowRight, 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  TrendingUp, 
  CheckCircle2, 
  ChevronDown 
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { PageTransition } from "@/components/layout/PageTransition"
import { authService } from "@/services/authService"
import { useToast } from "@/hooks/use-toast"

import { useAuth } from "@/hooks/useAuth"

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms & conditions.",
  }),
})

export default function Register() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true })
    }
  }, [isAuthenticated, navigate])

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      acceptTerms: false,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    try {
      await authService.registerWithEmail({
        email: values.email,
        password: values.password,
        fullName: values.name,
      })
      toast({
        title: "Account Created!",
        description: "Registration successful. Welcome to Finora!",
      })
      navigate("/dashboard")
    } catch (err: any) {
      toast({
        title: "Registration Failed",
        description: err.message || "Could not complete registration.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleLogin() {
    try {
      await authService.loginWithGoogle()
    } catch (err: any) {
      toast({
        title: "Google Sign-In Failed",
        description: err.message || "Unable to complete Google authentication.",
        variant: "destructive",
      })
    }
  }

  return (
    <PageTransition className="flex min-h-screen w-full bg-[#FAFAFE] dark:bg-background overflow-hidden font-sans">
      
      {/* LEFT SIDE: Glowing AI Visual & Testimonial Hero Banner */}
      <div className="relative hidden w-1/2 flex-col bg-[#0C061E] p-12 text-white lg:flex justify-between overflow-hidden">
        
        {/* Background Ambient Glow Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0C061E] via-[#150933] to-[#200B4D] z-0" />
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-purple-600/20 blur-[130px] rounded-full pointer-events-none z-0" />
        <div className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-indigo-600/20 blur-[110px] rounded-full pointer-events-none z-0" />

        {/* Top Logo */}
        <Link to="/" className="relative z-20 flex items-center gap-3 hover:opacity-90 transition-opacity w-max">
          <div className="bg-[#635BFF] p-2.5 rounded-xl shadow-lg shadow-[#635BFF]/30 flex items-center justify-center">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-white">AI Finance</span>
        </Link>

        {/* CENTER VISUAL: Glowing 3D Glassmorphism Cards & Robot */}
        <div className="relative z-20 my-auto flex items-center justify-center py-6">
          <div className="relative w-full max-w-lg flex items-center justify-center">
            
            {/* Glowing Light Ring background */}
            <div className="absolute w-[380px] h-[380px] rounded-full border border-purple-500/20 animate-pulse pointer-events-none" />
            <div className="absolute w-[440px] h-[440px] rounded-full border border-purple-500/10 pointer-events-none" />

            {/* Glowing Robot Head */}
            <div className="absolute left-[-20px] top-1/3 -translate-y-1/2 z-30 transform -rotate-6">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#635BFF] to-[#A855F7] p-0.5 shadow-[0_0_40px_rgba(168,85,247,0.5)]">
                <div className="w-full h-full bg-[#12082B] rounded-[22px] flex items-center justify-center">
                  <Bot className="h-10 w-10 text-purple-300 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
                </div>
              </div>
            </div>

            {/* Main Glass Card: Monthly Overview */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-[0_25px_60px_rgba(0,0,0,0.5)] w-[320px] flex flex-col gap-3 relative z-20 transform -rotate-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-purple-200/80">Monthly Overview</span>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-purple-200 bg-white/10 px-2.5 py-1 rounded-lg border border-white/10 cursor-pointer">
                  <span>May</span>
                  <ChevronDown className="h-3 w-3" />
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-purple-200/60">Total Balance</p>
                <p className="text-3xl font-extrabold text-white tracking-tight mt-0.5">$8,240.75</p>
                <div className="flex items-center text-[11px] font-bold text-emerald-400 mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> 12.5% vs last month
                </div>
              </div>

              {/* Glowing Line Chart */}
              <div className="w-full h-20 relative my-1">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 200 60" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="cardGradReg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A855F7" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M 0 50 Q 40 40, 80 45 T 140 20 T 200 10 L 200 60 L 0 60 Z" fill="url(#cardGradReg)" />
                  <path d="M 0 50 Q 40 40, 80 45 T 140 20 T 200 10" fill="none" stroke="#C084FC" strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="200" cy="10" r="4" fill="#E9D5FF" className="animate-ping" />
                  <circle cx="200" cy="10" r="4" fill="#C084FC" />
                </svg>
              </div>

              {/* AI Insight Sub-pill */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-start gap-2 backdrop-blur-md">
                <div className="p-1 bg-purple-500/20 rounded-lg text-purple-300 mt-0.5"><Bot className="h-3.5 w-3.5" /></div>
                <div className="text-[10px] text-purple-200/90 font-medium leading-tight">
                  <strong className="text-white block font-semibold mb-0.5">AI Insight</strong>
                  You're spending 18% less on dining out this month.
                </div>
              </div>
            </div>

            {/* Floating Side Card: Smart Budget */}
            <div className="absolute right-[-10px] bottom-[10px] bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 shadow-2xl w-[150px] flex flex-col items-center justify-center text-center gap-2 z-20 transform rotate-3">
              <span className="text-[10px] font-bold text-purple-200/80">Smart Budget</span>
              {/* Circular Gauge */}
              <div className="relative w-14 h-14 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3.5" />
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#C084FC" strokeWidth="3.5" strokeDasharray="78, 100" strokeLinecap="round" />
                </svg>
                <span className="absolute text-xs font-extrabold text-white">78%</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span> On Track
              </span>
            </div>

            {/* Floating 3D Chart Badges */}
            <div className="absolute top-[10px] right-[20px] bg-[#635BFF]/80 backdrop-blur-md p-2.5 rounded-xl border border-white/20 text-white shadow-lg z-20 transform rotate-12">
              <TrendingUp className="h-5 w-5" />
            </div>

          </div>
        </div>

        {/* BOTTOM TESTIMONIAL */}
        <div className="relative z-20 max-w-lg space-y-4">
          <div className="text-purple-400 font-serif text-5xl leading-none select-none">“</div>
          <p className="text-lg md:text-xl font-medium leading-relaxed text-purple-100">
            This platform completely transformed how I manage my monthly budgets and expenses. The <span className="text-purple-300 font-bold">AI insights</span> are incredibly accurate.
          </p>
          
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <img className="h-10 w-10 rounded-full border-2 border-purple-400/40 object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="Sofia Davis" />
              <div className="flex flex-col">
                <span className="font-bold text-white text-sm">Sofia Davis</span>
                <span className="text-purple-300/80 text-xs font-semibold flex items-center gap-1">
                  Verified User <CheckCircle2 className="h-3.5 w-3.5 fill-[#635BFF] text-white" />
                </span>
              </div>
            </div>

            {/* Pagination Dots */}
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-white/30"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-white/30"></span>
            </div>
          </div>
        </div>

      </div>
      
      {/* RIGHT SIDE: Auth Form Container */}
      <div className="flex flex-1 flex-col items-center justify-between p-6 md:p-12 relative bg-[#FAFAFE] dark:bg-background overflow-y-auto">
        
        {/* Top Header Actions (Theme Toggle) */}
        <div className="w-full flex justify-end">
          <ThemeToggle />
        </div>

        {/* Form Card */}
        <div className="w-full max-w-[420px] flex flex-col space-y-5 my-auto py-4">
          
          {/* Form Header */}
          <div className="flex flex-col space-y-2.5 text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D2FF] bg-[#F0EEFF] dark:bg-primary/10 px-3.5 py-1 w-max">
              <span className="text-xs">🚀</span>
              <span className="text-xs font-extrabold text-[#635BFF]">Get Started!</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Create an account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground font-medium">
              Enter your details below to create your account
            </p>
          </div>

          {/* Form Fields */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
              
              {/* Full Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-xs text-slate-700 dark:text-foreground">Full Name</FormLabel>
                    <FormControl>
                      <div className="relative flex items-center">
                        <User className="absolute left-3.5 h-4 w-4 text-slate-400" />
                        <Input 
                          placeholder="Sofia Davis" 
                          className="h-11 pl-10 bg-white dark:bg-card border-slate-200 dark:border-border focus-visible:ring-[#635BFF] rounded-xl text-sm font-medium" 
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email */}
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

              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-xs text-slate-700 dark:text-foreground">Password</FormLabel>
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

              {/* Terms Checkbox */}
              <FormField
                control={form.control}
                name="acceptTerms"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-2 space-y-0 pt-1">
                    <FormControl>
                      <Checkbox 
                        checked={field.value} 
                        onCheckedChange={field.onChange}
                        className="rounded-md border-slate-300 data-[state=checked]:bg-[#635BFF] data-[state=checked]:border-[#635BFF] mt-0.5"
                      />
                    </FormControl>
                    <FormLabel className="text-xs font-medium text-slate-600 dark:text-muted-foreground leading-normal cursor-pointer">
                      I agree to the <Link to="#" className="text-[#635BFF] font-semibold hover:underline">Terms of Service</Link> & <Link to="#" className="text-[#635BFF] font-semibold hover:underline">Privacy Policy</Link>
                    </FormLabel>
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-12 text-sm font-bold shadow-lg shadow-[#635BFF]/30 hover:shadow-[#635BFF]/40 transition-all mt-2 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#7C3AED] hover:from-[#5249E0] hover:to-[#6D28D9] text-white flex items-center justify-center gap-2"
              >
                {loading ? "Creating Account..." : "Create Account"} <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </Form>
          
          {/* Divider: or continue with */}
          <div className="relative flex items-center justify-center my-3">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-border"></div></div>
            <span className="relative bg-[#FAFAFE] dark:bg-background px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">or continue with</span>
          </div>

          {/* Social Sign-in Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {/* Google */}
            <button 
              type="button"
              onClick={handleGoogleLogin}
              className="h-11 border border-slate-200 dark:border-border bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-muted rounded-xl flex items-center justify-center transition-colors shadow-sm cursor-pointer"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
            </button>
            {/* GitHub */}
            <button type="button" className="h-11 border border-slate-200 dark:border-border bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-muted rounded-xl flex items-center justify-center transition-colors shadow-sm opacity-60">
              <svg className="h-5 w-5 fill-slate-800 dark:fill-foreground" viewBox="0 0 24 24">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/>
              </svg>
            </button>
            {/* LinkedIn */}
            <button type="button" className="h-11 border border-slate-200 dark:border-border bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-muted rounded-xl flex items-center justify-center transition-colors shadow-sm opacity-60">
              <svg className="h-5 w-5 fill-[#0A66C2]" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.7a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26z"/>
              </svg>
            </button>
          </div>

          {/* Footer Text */}
          <div className="text-center text-xs font-medium text-slate-500 dark:text-muted-foreground pt-1">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-[#635BFF] hover:underline">
              Sign in
            </Link>
          </div>

        </div>

        {/* Empty bottom spacer */}
        <div></div>

      </div>

    </PageTransition>
  )
}
