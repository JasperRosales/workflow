"use client"

import * as React from "react"
import { FolderOpen, RotateCcw, WandSparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ACCENTS, TEMPLATES } from "@/lib/constants"
import type { AccentId, ResumeState, TemplateId } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ToolbarProps {
  state: ResumeState
  onTemplateChange: (template: TemplateId) => void
  onAccentChange: (accent: AccentId) => void
  onImportFile: (file: File) => void
  onReset: () => void
  onLoadSample: () => void
}

/** Look-and-feel controls plus file actions. Scrolls sideways on phones. */
export function Toolbar({
  state,
  onTemplateChange,
  onAccentChange,
  onImportFile,
  onReset,
  onLoadSample,
}: ToolbarProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  return (
    <div className="border-b-2 border-foreground bg-background">
      <div className="no-scrollbar mx-auto flex max-w-[1560px] items-center gap-3 overflow-x-auto px-4 py-2.5">
        <div
          role="radiogroup"
          aria-label="Template"
          className="flex shrink-0 border-2 border-foreground"
        >
          {TEMPLATES.map((template) => {
            const active = state.config.template === template.id
            return (
              <button
                key={template.id}
                type="button"
                role="radio"
                aria-checked={active}
                title={template.description}
                onClick={() => onTemplateChange(template.id)}
                className={cn(
                  "h-9 px-3.5 text-sm font-semibold transition-colors",
                  active ? "bg-foreground text-background" : "hover:bg-muted"
                )}
              >
                {template.label}
              </button>
            )
          })}
        </div>

        <div
          role="radiogroup"
          aria-label="Accent colour"
          className="flex h-10 shrink-0 items-center gap-1.5 border-2 border-foreground px-2"
        >
          {ACCENTS.map((accent) => {
            const active = state.config.accent === accent.id
            return (
              <button
                key={accent.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={accent.label}
                title={accent.label}
                className={cn(
                  "size-6 shrink-0 border-2 border-foreground transition-transform focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  active ? "scale-110 ring-2 ring-foreground ring-offset-2" : "hover:scale-110"
                )}
                style={{ backgroundColor: accent.color }}
                onClick={() => onAccentChange(accent.id)}
              />
            )
          })}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
            <FolderOpen />
            Open backup
          </Button>
          <Button variant="ghost" size="sm" onClick={onLoadSample}>
            <WandSparkles />
            Sample
          </Button>
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw />
            Start over
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) onImportFile(file)
            event.target.value = ""
          }}
        />
      </div>
    </div>
  )
}
