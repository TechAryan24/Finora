// @ts-nocheck
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { mockUser } from "@/lib/mock-data"
import { motion } from "framer-motion"

export default function Settings() {
  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6 max-w-4xl pb-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground mt-1">Manage your account settings and preferences.</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 h-auto rounded-xl inline-flex w-full sm:w-auto overflow-x-auto justify-start sm:justify-center">
          <TabsTrigger value="profile" className="rounded-lg px-6 py-2">Profile</TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg px-6 py-2">Notifications</TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg px-6 py-2">Security</TabsTrigger>
        </TabsList>
        <div className="mt-6">
          <TabsContent value="profile" className="m-0 focus-visible:ring-0">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal details and public profile.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                  <Input id="name" defaultValue={mockUser.name} className="max-w-md bg-muted/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                  <Input id="email" defaultValue={mockUser.email} className="max-w-md bg-muted/30" />
                </div>
                <Button className="shadow-sm hover:shadow transition-all">Save Changes</Button>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="notifications" className="m-0 focus-visible:ring-0">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle>Email Notifications</CardTitle>
                <CardDescription>Choose what updates you want to receive.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                  <div className="space-y-0.5">
                    <Label className="text-base font-semibold">Budget Alerts</Label>
                    <p className="text-sm text-muted-foreground">Receive emails when you exceed your budget.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                  <div className="space-y-0.5">
                    <Label className="text-base font-semibold">Weekly Reports</Label>
                    <p className="text-sm text-muted-foreground">Receive a weekly summary of your finances.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="security" className="m-0 focus-visible:ring-0">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle>Security Preferences</CardTitle>
                <CardDescription>Update your password and secure your account.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="current" className="text-sm font-medium">Current Password</Label>
                  <Input id="current" type="password" className="max-w-md bg-muted/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new" className="text-sm font-medium">New Password</Label>
                  <Input id="new" type="password" className="max-w-md bg-muted/30" />
                </div>
                <Button className="shadow-sm hover:shadow transition-all">Update Password</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </motion.div>
  )
}
