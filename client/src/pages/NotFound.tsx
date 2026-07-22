import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Bot, ArrowLeft } from "lucide-react"
import { motion } from "framer-motion"
import { PageTransition } from "@/components/layout/PageTransition"

export default function NotFound() {
  return (
    <PageTransition className="flex h-screen flex-col items-center justify-center text-center px-4 bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} 
        animate={{ opacity: 1, scale: 1 }} 
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative z-10 flex flex-col items-center max-w-md"
      >
        <div className="bg-primary/10 p-4 rounded-3xl mb-8">
          <Bot className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-7xl font-bold tracking-tighter text-foreground mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-3 tracking-tight">Page Not Found</h2>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          Oops! It looks like the page you are looking for has been moved, deleted, or never existed in the first place.
        </p>
        <Link to="/">
          <Button size="lg" className="h-12 px-8 gap-2 shadow-sm hover:shadow-md transition-all">
            <ArrowLeft className="h-4 w-4" /> Return Home
          </Button>
        </Link>
      </motion.div>
    </PageTransition>
  )
}
