"use client"

import * as React from "react"

import { AppHeader } from "@/components/app-header"
import { Footer } from "@/components/footer"
import { EssayTool, SummarizerTool } from "@/components/tools/document-tools"
import { DetectorTool, GrammarTool, ParaphraserTool } from "@/components/tools/text-tools"
import { cn } from "@/lib/utils"

const TABS = [
  { id: "detector", label: "AI detector", hint: "Estimate whether text was written by AI.", Tool: DetectorTool },
  { id: "paraphraser", label: "Paraphraser", hint: "Reword text in the tone you pick.", Tool: ParaphraserTool },
  { id: "essay", label: "Essay writer", hint: "Draft an essay from a topic.", Tool: EssayTool },
  { id: "grammar", label: "Grammar", hint: "Fix spelling and grammar mistakes.", Tool: GrammarTool },
  { id: "summarizer", label: "Summarizer", hint: "Shorten long text to the key points.", Tool: SummarizerTool },
] as const

type TabId = (typeof TABS)[number]["id"]

export default function ToolsPage() {
  const [active, setActive] = React.useState<TabId>("detector")
  const tab = TABS.find((t) => t.id === active) ?? TABS[0]

  return (
    <div className="paper-grid flex min-h-svh flex-col">
      <AppHeader title="Writing tools" subtitle="AI help for essays and everyday writing" backHref="/" />

      <nav
        aria-label="Writing tools"
        className="sticky top-16 z-30 border-b-2 border-foreground bg-background/95 backdrop-blur-md"
      >
        <div role="tablist" className="no-scrollbar mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={active === t.id}
              onClick={() => setActive(t.id)}
              className={cn(
                "h-9 shrink-0 border-2 border-foreground px-3.5 text-sm font-semibold transition-colors",
                active === t.id ? "bg-foreground text-background" : "bg-background hover:bg-muted"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
        <h2 className="font-heading text-2xl font-bold">{tab.label}</h2>
        <p className="mt-1 mb-5 text-sm text-muted-foreground">{tab.hint}</p>
        {TABS.map(({ id, Tool }) => (
          <div key={id} hidden={id !== active}>
            <Tool />
          </div>
        ))}
      </main>

      <Footer />
    </div>
  )
}
