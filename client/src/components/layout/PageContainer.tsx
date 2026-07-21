import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function PageContainer({ children, className, ...props }: PageContainerProps) {
  return (
    <div className={cn("p-4 md:p-8 pt-6", className)} {...props}>
      {children}
    </div>
  )
}
