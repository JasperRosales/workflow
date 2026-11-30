"use client"

import * as React from "react"
import {
  FileArchive,
  FileText,
  FileType2,
  LoaderCircle,
  ScrollText,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { RESUME_FORMATS, type ResumeFormat } from "@/lib/resume-export"
import { cn } from "@/lib/utils"

const ICONS: Record<ResumeFormat, React.ComponentType<{ className?: string }>> = {
  pdf: FileText,
  docx: FileType2,
  txt: ScrollText,
  json: FileArchive,
}

/** Bottom sheet on phones, centred dialog from `sm` up. */
export const sheetClass =
  "top-auto bottom-0 left-0 max-h-[88svh] translate-x-0 translate-y-0 overflow-y-auto border-x-0 border-b-0 p-5 pb-safe shadow-none sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:max-w-md sm:translate-x-[-50%] sm:translate-y-[-50%] sm:border-2 sm:p-6 sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"

export function ExportDialog({
  open,
  onOpenChange,
  fileStem,
  busy,
  onExport,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  fileStem: string
  busy: ResumeFormat | null
  onExport: (format: ResumeFormat) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={sheetClass}>
        <DialogHeader className="text-left">
          <DialogTitle>Download resume</DialogTitle>
          <DialogDescription>Choose a format. You can download more than one.</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-2.5">
          {RESUME_FORMATS.map((format, index) => {
            const Icon = ICONS[format.id]
            const loading = busy === format.id
            return (
              <li key={format.id}>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => onExport(format.id)}
                  className={cn(
                    "flex w-full items-center gap-3 border-2 border-foreground p-3 text-left transition-all disabled:opacity-60",
                    "shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
                    index === 0 ? "bg-highlight" : "bg-background"
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center border-2 border-foreground bg-background">
                    {loading ? (
                      <LoaderCircle className="size-5 animate-spin" />
                    ) : (
                      <Icon className="size-5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">{format.label}</span>
                      <span className="text-xs text-muted-foreground">{format.ext}</span>
                    </span>
                    <span className="block text-sm leading-snug text-muted-foreground">
                      {loading ? "Preparing your file..." : format.description}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="truncate text-xs text-muted-foreground">
          Saved as <span className="font-medium text-foreground">{fileStem}</span>
        </p>
      </DialogContent>
    </Dialog>
  )
}
