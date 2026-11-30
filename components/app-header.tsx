import * as React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "font-heading flex size-10 shrink-0 items-center justify-center border-2 border-foreground bg-highlight text-xl leading-none font-extrabold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]",
        className
      )}
    >
      W
    </span>
  )
}

export function AppHeader({
  title,
  subtitle,
  backHref,
  actions,
  sticky = true,
  wide = false,
}: {
  title: string
  subtitle?: string
  backHref?: string
  actions?: React.ReactNode
  sticky?: boolean
  /** Match the builder's wider layout. */
  wide?: boolean
}) {
  return (
    <header
      className={cn(
        "z-40 border-b-2 border-foreground bg-background/90 backdrop-blur-md",
        sticky && "sticky top-0"
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-16 items-center gap-3 px-4",
          wide ? "max-w-[1560px]" : "max-w-7xl sm:px-6 lg:px-8"
        )}
      >
        {backHref ? (
          <Link
            href={backHref}
            aria-label="Back to all tools"
            className="flex size-10 shrink-0 items-center justify-center border-2 border-foreground bg-background shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            <ArrowLeft className="size-5" />
          </Link>
        ) : (
          <Link href="/" aria-label="Workflow home">
            <LogoMark />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="font-heading truncate text-lg leading-tight font-bold sm:text-xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="truncate text-xs text-muted-foreground sm:text-sm">
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  )
}
