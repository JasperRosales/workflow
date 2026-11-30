"use client"

import * as React from "react"
import { LoaderCircle } from "lucide-react"

export function useTool<T = Record<string, unknown>>(endpoint: string) {
  const [data, setData] = React.useState<T | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const run = async (payload: Record<string, unknown>) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "The request failed. Try again.")
      setData(json as T)
    } catch (e) {
      setError(e instanceof Error ? e.message : "The request failed. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return { data, error, loading, run }
}

export const inputClass =
  "w-full border-2 border-foreground bg-card p-3 text-base shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] placeholder:text-muted-foreground/70 focus:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 sm:text-sm"

export const selectClass =
  "h-11 min-w-0 flex-1 border-2 border-foreground bg-card px-3 text-base font-semibold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:h-10 sm:flex-none sm:text-sm"

export const submitClass =
  "flex h-11 w-full items-center justify-center gap-2 border-2 border-foreground bg-highlight px-6 text-sm font-semibold text-highlight-foreground shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:pointer-events-none disabled:opacity-50 sm:w-auto"

export function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  return (
    <div className="relative">
      <textarea
        className={`${inputClass} min-h-48 resize-y pb-8 sm:min-h-56`}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className="pointer-events-none absolute right-3 bottom-3 text-xs text-muted-foreground tabular-nums">
        {words} {words === 1 ? "word" : "words"}
      </span>
    </div>
  )
}

export function ToolResult({
  loading,
  error,
  children,
}: {
  loading: boolean
  error: string | null
  children: React.ReactNode
}) {
  if (loading) {
    return (
      <div
        role="status"
        className="mt-6 flex items-center gap-2 border-2 border-dashed border-foreground/40 p-4 text-sm text-muted-foreground"
      >
        <LoaderCircle className="size-4 animate-spin" /> Working on it. This
        usually takes a few seconds.
      </div>
    )
  }
  if (error) {
    return (
      <p
        role="alert"
        className="mt-6 border-2 border-foreground bg-red-50 p-3 text-sm text-red-700 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
      >
        {error}
      </p>
    )
  }
  return <>{children}</>
}

export function ResultCard({
  title,
  actions,
  children,
}: {
  title: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="mt-6 border-2 border-foreground bg-card shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-foreground px-4 py-3 sm:px-5">
        <h3 className="font-heading text-lg font-bold">{title}</h3>
        {actions}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  )
}
