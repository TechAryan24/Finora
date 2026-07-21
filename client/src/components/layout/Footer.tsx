export function Footer() {
  return (
    <footer className="border-t border-border py-4 md:py-0 bg-background">
      <div className="container flex items-center justify-between gap-4 md:h-14">
        <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
          &copy; {new Date().getFullYear()} AI Finance Platform. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
