import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { useLocation } from "react-router-dom"
import { PageTransition } from "./PageTransition"

interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function PageContainer({ children, className, ...props }: PageContainerProps) {
  const location = useLocation()
  
  return (
    <div className={cn("flex-1 space-y-4 p-3.5 sm:p-6 lg:p-8 pt-4 sm:pt-6 overflow-hidden", className)} {...props}>
      <PageTransition key={location.pathname} className="h-full">
        {children}
      </PageTransition>
    </div>
  )
}
