import React, { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "next-themes"
import {
  User,
  Palette,
  Bot,
  Bell,
  Shield,
  Check,
  Sun,
  Moon,
  Laptop,
  KeyRound,
  LogOut,
  Trash2,
  Camera,
  Globe,
  Clock,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Sparkles,
  Upload,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { useAuth } from "@/hooks/useAuth"
import { settingsService } from "@/services/settingsService"
import { supabase } from "@/lib/supabase"
import { useCurrency } from "@/context/CurrencyContext"

const TIMEZONES = [
  { value: "IST / UTC+05:30", label: "IST (India Standard Time - UTC+05:30)" },
  { value: "UTC / GMT", label: "UTC (Coordinated Universal Time - GMT)" },
  { value: "EST / UTC-05:00", label: "EST (Eastern Standard Time - UTC-05:00)" },
  { value: "PST / UTC-08:00", label: "PST (Pacific Standard Time - UTC-08:00)" },
  { value: "CET / UTC+01:00", label: "CET (Central European Time - UTC+01:00)" },
]

// 10 High Quality 3D Cartoonist Avatar Presets
const AVATAR_PRESETS = [
  "https://api.dicebear.com/7.x/bottts/svg?seed=FinoraRobo&backgroundColor=b6e3f4",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=FinoraGirl&backgroundColor=ffdfbf",
  "https://api.dicebear.com/7.x/fun-emoji/svg?seed=FinoraHappy&backgroundColor=c0aede",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=FinoraHero&backgroundColor=d1d4f9",
  "https://api.dicebear.com/7.x/bottts/svg?seed=FinoraSpark&backgroundColor=ffd5dc",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=FinoraCoolGuy&backgroundColor=c0aede",
  "https://api.dicebear.com/7.x/fun-emoji/svg?seed=FinoraStar&backgroundColor=b6e3f4",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=FinoraWizard&backgroundColor=ffdfbf",
  "https://api.dicebear.com/7.x/bottts/svg?seed=FinoraTitan&backgroundColor=d1d4f9",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=FinoraGamer&backgroundColor=ffd5dc",
]

// Client-side HTML5 Canvas Image Compression for device files
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const maxDim = 256
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width)
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height)
            height = maxDim;
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height)
          resolve(canvas.toDataURL('image/png', 0.85))
        } else {
          resolve(e.target?.result as string)
        }
      }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = e.target?.result as string
    }
    reader.onerror = (err) => reject(err)
    reader.readAsDataURL(file)
  })
}

export default function Settings() {
  const { user, dbUser, logout, updateCurrencySymbol, syncUserWithBackend } = useAuth()
  const { preferredCurrency, supportedCurrencies, setCurrency: setGlobalCurrency } = useCurrency()
  const { setTheme: setNextTheme } = useTheme()

  // State Management
  const [, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Section 1: Profile State
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [currency, setCurrency] = useState(preferredCurrency || "INR")
  const [timeZone, setTimeZone] = useState("IST / UTC+05:30")
  const [avatarUrl, setAvatarUrl] = useState("")

  // Section 2: Appearance State
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system")
  const [accentColor, setAccentColor] = useState<"purple" | "blue" | "emerald">("purple")

  // Section 3: AI Preferences State
  const [enableCopilot, setEnableCopilot] = useState(true)
  const [enableForecast, setEnableForecast] = useState(true)
  const [enableHealthScore, setEnableHealthScore] = useState(true)
  const [aiResponseStyle, setAiResponseStyle] = useState<"short" | "balanced" | "detailed">("balanced")

  // Section 4: Notifications State
  const [budgetAlerts, setBudgetAlerts] = useState(true)
  const [weeklySummary, setWeeklySummary] = useState(true)
  const [largeExpenseAlerts, setLargeExpenseAlerts] = useState(true)
  const [monthlyAIReport, setMonthlyAIReport] = useState(false)

  // Section 5: Security State & Modals
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [updatingPassword, setUpdatingPassword] = useState(false)

  const [activeSessions, setActiveSessions] = useState<any[]>([])
  const [showAvatarDialog, setShowAvatarDialog] = useState(false)
  const [customAvatarInput, setCustomAvatarInput] = useState("")
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedAvatarCandidate, setSelectedAvatarCandidate] = useState<string>("")
  const [uploadingDeviceImage, setUploadingDeviceImage] = useState<boolean>(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("")
  const [deletingAccount, setDeletingAccount] = useState(false)

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  // Fetch settings on mount
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await settingsService.getProfile()
        if (res?.success && res.user) {
          const u = res.user
          setName(u.name || "")
          setPhone(u.phone || "")
          setCurrency(u.currency || "₹")
          setTimeZone(u.timeZone || "IST / UTC+05:30")
          setAvatarUrl(u.avatarUrl || "")
          if (u.currency) {
            updateCurrencySymbol(u.currency)
          }

          if (u.preferences) {
            const loadedTheme = (u.preferences.theme as any) || "system"
            const loadedAccent = (u.preferences.accentColor as any) || "purple"

            setTheme(loadedTheme)
            setNextTheme(loadedTheme)
            setAccentColor(loadedAccent)
            document.documentElement.setAttribute("data-accent", loadedAccent)
            localStorage.setItem("finora_accent_color", loadedAccent)

            setEnableCopilot(u.preferences.enableCopilot ?? true)
            setEnableForecast(u.preferences.enableForecast ?? true)
            setEnableHealthScore(u.preferences.enableHealthScore ?? true)
            setAiResponseStyle((u.preferences.aiResponseStyle as any) || "balanced")

            setBudgetAlerts(u.preferences.budgetAlerts ?? true)
            setWeeklySummary(u.preferences.weeklySummary ?? true)
            setLargeExpenseAlerts(u.preferences.largeExpenseAlerts ?? true)
            setMonthlyAIReport(u.preferences.monthlyAIReport ?? false)
          }
        }

        const sessionRes = await settingsService.getSessions()
        if (sessionRes?.sessions) {
          setActiveSessions(sessionRes.sessions)
        }
      } catch (err: any) {
        console.error("Failed to load settings from server:", err)
        setName(dbUser?.name || user?.user_metadata?.full_name || user?.user_metadata?.name || "")
        setAvatarUrl(dbUser?.avatarUrl || user?.user_metadata?.avatar_url || "")
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [user, dbUser])

  // Save Profile
  const handleSaveProfile = async () => {
    try {
      setSaving(true)
      setErrorMessage(null)
      await settingsService.updateProfile({ name, phone, currency, timeZone })
      await setGlobalCurrency(currency)
      updateCurrencySymbol(currency)
      await syncUserWithBackend()
      showToast("Profile details & global currency updated successfully")
    } catch (err: any) {
      console.error(err)
      setErrorMessage(err.response?.data?.message || "Failed to update profile details.")
    } finally {
      setSaving(false)
    }
  }

  // Handle device file upload (HTML5 Canvas Compressed PNG)
  const handleDeviceFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingDeviceImage(true)
      const compressedDataUrl = await compressImageFile(file)
      setSelectedAvatarCandidate(compressedDataUrl)
      setCustomAvatarInput("")
      showToast("Device image loaded! Click 'Save Avatar' to apply.")
    } catch (err) {
      console.error("Failed to process device image:", err)
      showToast("Failed to process image file")
    } finally {
      setUploadingDeviceImage(false)
    }
  }

  // Save Avatar URL to database & broadcast instant update across website
  const handleSaveAvatar = async (urlToSave?: string) => {
    const finalUrl = urlToSave || selectedAvatarCandidate || customAvatarInput || avatarUrl
    if (!finalUrl) return

    try {
      setSaving(true)
      await settingsService.updateAvatar(finalUrl)
      setAvatarUrl(finalUrl)
      if (syncUserWithBackend) {
        await syncUserWithBackend()
      }
      window.dispatchEvent(new Event('userProfileUpdated'))
      window.dispatchEvent(new Event('financialDataChanged'))
      setShowAvatarDialog(false)
      showToast("Profile avatar updated successfully!")
    } catch (err: any) {
      console.error(err)
      showToast("Failed to update avatar")
    } finally {
      setSaving(false)
    }
  }

  // Save Theme
  const handleThemeChange = async (newTheme: "light" | "dark" | "system") => {
    setTheme(newTheme)
    setNextTheme(newTheme)
    try {
      await settingsService.updateTheme({ theme: newTheme, accentColor })
      await syncUserWithBackend()
      showToast(`Theme changed to ${newTheme}`)
    } catch (err: any) {
      console.error(err)
    }
  }

  // Save Accent Color
  const handleAccentChange = async (newAccent: "purple" | "blue" | "emerald") => {
    setAccentColor(newAccent)
    document.documentElement.setAttribute("data-accent", newAccent)
    localStorage.setItem("finora_accent_color", newAccent)
    try {
      await settingsService.updateTheme({ theme, accentColor: newAccent })
      await syncUserWithBackend()
      showToast(`Accent color set to ${newAccent}`)
    } catch (err: any) {
      console.error(err)
    }
  }

  // Save AI Preferences
  const handleAiPreferenceToggle = async (key: string, value: any) => {
    const updated = {
      enableCopilot,
      enableForecast,
      enableHealthScore,
      aiResponseStyle,
      [key]: value,
    }
    try {
      await settingsService.updateAiPreferences(updated)
      await syncUserWithBackend()
      window.dispatchEvent(new CustomEvent("aiPreferencesChanged"))
      window.dispatchEvent(new CustomEvent("financialDataChanged"))
      showToast("AI preferences saved")
    } catch (err: any) {
      console.error(err)
    }
  }

  // Save Notifications
  const handleNotificationToggle = async (key: string, value: boolean) => {
    const updated = {
      budgetAlerts,
      weeklySummary,
      largeExpenseAlerts,
      monthlyAIReport,
      [key]: value,
    }
    try {
      await settingsService.updateNotifications(updated)
      await syncUserWithBackend()
      showToast("Notification preferences updated")
    } catch (err: any) {
      console.error(err)
    }
  }

  // Handle Update Password
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPassword || newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters long.")
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please ensure both fields are identical.")
      return
    }

    try {
      setUpdatingPassword(true)
      setErrorMessage(null)

      // 1. Update password via backend API endpoint (Supabase Admin)
      await settingsService.updatePassword(newPassword)

      // 2. Sync client Supabase auth session if active
      try {
        await supabase.auth.updateUser({ password: newPassword })
      } catch (sbErr) {
        console.warn("Client Supabase metadata password sync warning:", sbErr)
      }

      setNewPassword("")
      setConfirmPassword("")
      showToast("Password updated successfully!")
    } catch (err: any) {
      console.error("Password update error:", err)
      const msg = err.response?.data?.error || err.message || "Failed to update password. Please try again."
      setErrorMessage(msg)
    } finally {
      setUpdatingPassword(false)
    }
  }

  // Logout All Devices
  const handleLogoutAllDevices = async () => {
    try {
      setSaving(true)
      await settingsService.logoutAllSessions()
      showToast("Logged out of all other sessions")
      setTimeout(() => logout(), 1000)
    } catch (err: any) {
      console.error(err)
      showToast("Failed to logout all devices")
    } finally {
      setSaving(false)
    }
  }

  // Delete Account
  const handleDeleteAccount = async () => {
    if (deleteConfirmationText !== "DELETE") {
      return
    }

    try {
      setDeletingAccount(true)
      await settingsService.deleteAccount()
      setShowDeleteModal(false)
      showToast("Account deleted.")
      setTimeout(() => {
        logout()
      }, 1200)
    } catch (err: any) {
      console.error("Failed to delete account:", err)
      showToast("Failed to delete account.")
      setDeletingAccount(false)
    }
  }

  const displayName = name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User"
  const userEmail = user?.email || dbUser?.email || ""
  const initials = displayName ? displayName.charAt(0).toUpperCase() : "U"
  const isGoogleConnected = user?.app_metadata?.provider === "google" || user?.identities?.some(i => i.provider === "google")

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto space-y-6 pb-12"
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-[#635BFF] text-white px-4 py-3 rounded-xl shadow-lg font-medium text-sm border border-white/20"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Streamlined preferences for your personal profile, appearance, AI behavior, and account security.
          </p>
        </div>
        <Badge variant="outline" className="w-fit text-xs font-semibold px-3 py-1 bg-muted/30 border-border/60">
          Finora Core v1.0
        </Badge>
      </div>

      {errorMessage && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Tabs Container */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-muted/40 p-1.5 rounded-2xl border border-border/40 grid grid-cols-2 sm:grid-cols-5 gap-1 h-auto">
          <TabsTrigger value="profile" className="rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all">
            <User className="w-4 h-4 text-[#635BFF]" />
            <span>Profile</span>
          </TabsTrigger>

          <TabsTrigger value="appearance" className="rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all">
            <Palette className="w-4 h-4 text-purple-500" />
            <span>Appearance</span>
          </TabsTrigger>

          <TabsTrigger value="ai" className="rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all">
            <Bot className="w-4 h-4 text-blue-500" />
            <span>AI Controls</span>
          </TabsTrigger>

          <TabsTrigger value="notifications" className="rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all">
            <Bell className="w-4 h-4 text-amber-500" />
            <span>Notifications</span>
          </TabsTrigger>

          <TabsTrigger value="security" className="rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span>Security</span>
          </TabsTrigger>
        </TabsList>

        {/* ---------------------------------------------------- */}
        {/* TAB 1: 👤 PROFILE */}
        {/* ---------------------------------------------------- */}
        <TabsContent value="profile" className="focus-visible:outline-none">
          <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <User className="w-5 h-5 text-[#635BFF]" /> Profile Information
                  </CardTitle>
                  <CardDescription>Manage your primary account details and region preferences.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-5 p-4 rounded-xl bg-muted/30 border border-border/40">
                <div className="relative group">
                  <Avatar className="h-20 w-20 border-2 border-[#635BFF]/40 shadow-sm">
                    {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
                    <AvatarFallback className="bg-[#635BFF]/10 text-[#635BFF] font-bold text-2xl">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    onClick={() => setShowAvatarDialog(true)}
                    className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                </div>
                <div>
                  <h3 className="font-bold text-lg">{displayName}</h3>
                  <p className="text-xs text-muted-foreground">{userEmail}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAvatarDialog(true)}
                      className="h-8 rounded-lg text-xs font-semibold border-border/60"
                    >
                      Change Avatar
                    </Button>
                  </div>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="bg-muted/20 border-border/60 rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email" className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                      Email Address
                    </Label>
                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 text-[10px] px-1.5 py-0 border-emerald-500/20 font-semibold">
                      Read-only
                    </Badge>
                  </div>
                  <Input
                    id="email"
                    value={userEmail}
                    disabled
                    className="bg-muted/40 border-border/40 rounded-xl opacity-75 cursor-not-allowed text-muted-foreground font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="bg-muted/20 border-border/60 rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#635BFF]" /> Currency Symbol
                  </Label>
                  <Select
                    value={currency}
                    onValueChange={(val) => {
                      setCurrency(val)
                      setGlobalCurrency(val)
                    }}
                  >
                    <SelectTrigger className="bg-muted/20 border-border/60 rounded-xl h-11 font-bold">
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl max-h-[320px]">
                      {supportedCurrencies.map((c) => (
                        <SelectItem key={c.code} value={c.code} className="font-semibold py-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{c.flag}</span>
                            <span className="font-bold">{c.code}</span>
                            <span className="text-muted-foreground text-xs">({c.name} - {c.symbol})</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#635BFF]" /> Primary Time Zone
                  </Label>
                  <Select value={timeZone} onValueChange={setTimeZone}>
                    <SelectTrigger className="bg-muted/20 border-border/60 rounded-xl">
                      <SelectValue placeholder="Select time zone" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>

            <CardFooter className="bg-muted/20 border-t border-border/40 py-4 flex justify-end">
              <Button
                onClick={handleSaveProfile}
                disabled={saving}
                className="bg-[#635BFF] hover:bg-[#5249E0] text-white font-semibold rounded-xl px-6 shadow-sm"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save Profile
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* ---------------------------------------------------- */}
        {/* TAB 2: 🎨 APPEARANCE */}
        {/* ---------------------------------------------------- */}
        <TabsContent value="appearance" className="focus-visible:outline-none">
          <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Palette className="w-5 h-5 text-purple-500" /> App Appearance
              </CardTitle>
              <CardDescription>Personalize Finora's theme interface and primary accent style.</CardDescription>
            </CardHeader>

            <CardContent className="space-y-8 pt-6">
              {/* Theme Selection */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Theme Mode</Label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: "light", label: "Light", icon: Sun },
                    { key: "dark", label: "Dark", icon: Moon },
                    { key: "system", label: "System", icon: Laptop },
                  ].map((item) => {
                    const Icon = item.icon
                    const isSelected = theme === item.key
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleThemeChange(item.key as any)}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#635BFF] bg-[#635BFF]/10 text-[#635BFF] shadow-sm font-bold"
                            : "border-border/60 bg-muted/20 hover:bg-muted/40 text-muted-foreground"
                        }`}
                      >
                        <Icon className="w-6 h-6 mb-2" />
                        <span className="text-xs font-semibold">{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Accent Color Selection */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Accent Color</Label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: "purple", label: "Purple (Default)", bgClass: "bg-purple-600", borderClass: "border-purple-500" },
                    { key: "blue", label: "Blue", bgClass: "bg-blue-600", borderClass: "border-blue-500" },
                    { key: "emerald", label: "Emerald", bgClass: "bg-emerald-600", borderClass: "border-emerald-500" },
                  ].map((color) => {
                    const isSelected = accentColor === color.key
                    return (
                      <button
                        key={color.key}
                        type="button"
                        onClick={() => handleAccentChange(color.key as any)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? `bg-muted/60 ${color.borderClass} ring-1 ${color.borderClass}`
                            : "border-border/60 bg-muted/20 hover:bg-muted/40"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className={`w-4 h-4 rounded-full ${color.bgClass}`} />
                          <span className="text-xs font-medium">{color.label}</span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-primary" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------------------------------------------------- */}
        {/* TAB 3: 🤖 AI PREFERENCES */}
        {/* ---------------------------------------------------- */}
        <TabsContent value="ai" className="focus-visible:outline-none">
          <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Bot className="w-5 h-5 text-blue-500" /> AI Behavior & Preferences
              </CardTitle>
              <CardDescription>Customize your AI assistant, smart predictions, and response styles.</CardDescription>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              {/* AI Toggles */}
              <div className="grid grid-cols-1 gap-3">
                {[
                  {
                    key: "enableCopilot",
                    label: "AI Copilot",
                    desc: "Get instant, smart answers to your money questions.",
                    state: enableCopilot,
                    setState: setEnableCopilot,
                  },
                  {
                    key: "enableForecast",
                    label: "Spending Forecast",
                    desc: "Predict your next month's spending and savings.",
                    state: enableForecast,
                    setState: setEnableForecast,
                  },
                  {
                    key: "enableHealthScore",
                    label: "Financial Health Score",
                    desc: "Show your overall financial health score.",
                    state: enableHealthScore,
                    setState: setEnableHealthScore,
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                    <div className="space-y-0.5 max-w-[80%]">
                      <Label className="text-sm font-semibold">{item.label}</Label>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={item.state}
                      onCheckedChange={(val) => {
                        item.setState(val)
                        handleAiPreferenceToggle(item.key, val)
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* AI Response Style Dropdown */}
              <div className="space-y-2 pt-2 border-t border-border/40">
                <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" /> AI Response Style
                </Label>
                <Select
                  value={aiResponseStyle}
                  onValueChange={(val) => {
                    setAiResponseStyle(val as any)
                    handleAiPreferenceToggle("aiResponseStyle", val)
                  }}
                >
                  <SelectTrigger className="bg-muted/20 border-border/60 rounded-xl">
                    <SelectValue placeholder="Select AI response style" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="short">Short — Direct summaries & concise bullet points</SelectItem>
                    <SelectItem value="balanced">Balanced — Optimal balance of context & clarity</SelectItem>
                    <SelectItem value="detailed">Detailed — In-depth financial breakdowns & analysis</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------------------------------------------------- */}
        {/* TAB 4: 🔔 NOTIFICATIONS */}
        {/* ---------------------------------------------------- */}
        <TabsContent value="notifications" className="focus-visible:outline-none">
          <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" /> Notification Settings
              </CardTitle>
              <CardDescription>Select which financial alerts and automated AI digests you wish to receive.</CardDescription>
            </CardHeader>

            <CardContent className="space-y-3 pt-6">
              {[
                {
                  key: "budgetAlerts",
                  label: "Budget Alerts",
                  desc: "Receive instant notifications when spending reaches 80% or exceeds budget targets.",
                  state: budgetAlerts,
                  setState: setBudgetAlerts,
                },
                {
                  key: "weeklySummary",
                  label: "Weekly Financial Summary",
                  desc: "Get a clean weekly email digest summarizing cash inflows, outflows, and savings.",
                  state: weeklySummary,
                  setState: setWeeklySummary,
                },
                {
                  key: "largeExpenseAlerts",
                  label: "Large Expense Alerts",
                  desc: "Receive notifications whenever an unusually high transaction is recorded.",
                  state: largeExpenseAlerts,
                  setState: setLargeExpenseAlerts,
                },
                {
                  key: "monthlyAIReport",
                  label: "Monthly AI Report",
                  desc: "Receive a comprehensive end-of-month AI evaluation of financial progress.",
                  state: monthlyAIReport,
                  setState: setMonthlyAIReport,
                },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                  <div className="space-y-0.5 max-w-[80%]">
                    <Label className="text-sm font-semibold">{item.label}</Label>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch
                    checked={item.state}
                    onCheckedChange={(val) => {
                      item.setState(val)
                      handleNotificationToggle(item.key, val)
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------------------------------------------------- */}
        {/* TAB 5: 🔒 SECURITY */}
        {/* ---------------------------------------------------- */}
        <TabsContent value="security" className="focus-visible:outline-none">
          <div className="space-y-6">
            {/* Change Password Card */}
            <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-emerald-500" /> Change Password
                </CardTitle>
                <CardDescription>Update your password to keep your Finora account secure.</CardDescription>
              </CardHeader>
              <form onSubmit={handleUpdatePassword}>
                <CardContent className="space-y-4 pt-6">
                  {errorMessage && (
                    <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs font-semibold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2 sm:col-span-2">
                      <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">New Password</Label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value)
                          if (errorMessage) setErrorMessage(null)
                        }}
                        placeholder="••••••••••••"
                        className="bg-muted/20 border-border/60 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Confirm New Password</Label>
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value)
                          if (errorMessage) setErrorMessage(null)
                        }}
                        placeholder="••••••••••••"
                        className="bg-muted/20 border-border/60 rounded-xl"
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/20 border-t border-border/40 py-4 flex justify-end">
                  <Button
                    type="submit"
                    disabled={updatingPassword}
                    className="bg-[#635BFF] hover:bg-[#5249E0] text-white font-semibold rounded-xl px-6 shadow-sm"
                  >
                    {updatingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Update Password
                  </Button>
                </CardFooter>
              </form>
            </Card>

            {/* Connected Account & Sessions */}
            <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#635BFF]" /> Account & Active Sessions
                </CardTitle>
                <CardDescription>Overview of linked sign-in providers and active login sessions.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                {/* Google Connected Status */}
                <div className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-border/40 shadow-xs">
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">Google Account</h4>
                      <p className="text-xs text-muted-foreground">Single Sign-On Authentication</p>
                    </div>
                  </div>
                  <Badge variant={isGoogleConnected ? "default" : "secondary"} className="rounded-lg px-2.5 py-1 text-xs">
                    {isGoogleConnected ? "Connected" : "Not Linked"}
                  </Badge>
                </div>

                {/* Active Session Item */}
                {activeSessions.map((session, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-muted/40 rounded-xl border border-border/40">
                        <Smartphone className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm">{session.device}</h4>
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] px-1.5 py-0 border-emerald-500/20">
                            Current Device
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">IP: {session.ipAddress}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>

              {/* Action Buttons */}
              <CardFooter className="bg-muted/20 border-t border-border/40 py-4 flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogoutAllDevices}
                  className="rounded-xl border-border/60 text-xs font-semibold flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout All Devices
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setShowDeleteModal(true)}
                  className="rounded-xl text-xs font-semibold flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Account
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Cartoonist & Device Image Upload Avatar Dialog */}
      <Dialog open={showAvatarDialog} onOpenChange={setShowAvatarDialog}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 border border-border shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#635BFF]" /> Update Profile Avatar
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Choose a cartoonist preset avatar, upload an image from your device, or paste a custom URL.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* Live Selected Avatar Candidate Preview */}
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-muted/30 border border-border/50">
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-muted-foreground mb-2">Live Selected Preview</span>
              <Avatar className="h-20 w-20 border-4 border-[#635BFF] shadow-lg shadow-indigo-500/20">
                <AvatarImage src={selectedAvatarCandidate || avatarUrl} />
                <AvatarFallback className="bg-[#635BFF]/20 text-[#635BFF] font-bold text-2xl">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Cartoonist Presets Grid */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Cartoonist Presets</Label>
              <div className="grid grid-cols-5 gap-2.5 max-h-40 overflow-y-auto p-2 rounded-xl bg-muted/20 border border-border/40">
                {AVATAR_PRESETS.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setSelectedAvatarCandidate(url)
                      setCustomAvatarInput("")
                    }}
                    className={`flex-shrink-0 p-1.5 rounded-xl transition-all hover:scale-105 cursor-pointer ${
                      selectedAvatarCandidate === url
                        ? "ring-2 ring-[#635BFF] bg-[#635BFF]/20 scale-105"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <Avatar className="h-11 w-11 mx-auto">
                      <AvatarImage src={url} alt={`Cartoon Avatar ${i + 1}`} />
                    </Avatar>
                  </button>
                ))}
              </div>
            </div>

            {/* Device Image File Upload Option */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Select Image from Device</Label>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleDeviceFileUpload}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingDeviceImage}
                className="w-full flex items-center justify-center gap-2 rounded-xl border-dashed border-border/80 hover:border-[#635BFF] bg-muted/30 hover:bg-muted/60 text-foreground cursor-pointer h-11 text-xs font-semibold transition-all"
              >
                {uploadingDeviceImage ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#635BFF]" />
                ) : (
                  <Upload className="w-4 h-4 text-[#635BFF]" />
                )}
                <span>{uploadingDeviceImage ? "Compressing & Processing..." : "Choose Image File from Device"}</span>
              </Button>
            </div>

            {/* Custom URL Input Option */}
            <div className="space-y-2">
              <Label htmlFor="customAvatar" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Or Enter Custom Image URL</Label>
              <Input
                id="customAvatar"
                placeholder="https://example.com/avatar.jpg"
                value={customAvatarInput}
                onChange={(e) => {
                  setCustomAvatarInput(e.target.value)
                  setSelectedAvatarCandidate(e.target.value)
                }}
                className="rounded-xl bg-background border-border"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowAvatarDialog(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              onClick={() => handleSaveAvatar()}
              disabled={saving || (!selectedAvatarCandidate && !customAvatarInput)}
              className="bg-[#635BFF] hover:bg-[#5249E0] text-white rounded-xl font-bold shadow-md shadow-indigo-500/20"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              Save Avatar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-md rounded-2xl border-red-500/30">
          <DialogHeader>
            <DialogTitle className="text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Permanent Account Deletion
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. All your budgets, transactions, financial logs, and AI history will be permanently erased.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <p className="text-xs text-muted-foreground">
              Please type <span className="font-bold text-foreground font-mono">DELETE</span> to confirm account deletion.
            </p>
            <Input
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              placeholder="DELETE"
              className="rounded-xl border-red-500/40 focus-visible:ring-red-500"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deleteConfirmationText !== "DELETE" || deletingAccount}
              className="rounded-xl bg-red-600 hover:bg-red-700 text-white"
            >
              {deletingAccount ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
