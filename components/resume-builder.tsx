"use client"

import * as React from "react"
import { Download, Eye, PencilLine, ShieldCheck } from "lucide-react"

import { AppHeader } from "@/components/app-header"
import { ChecklistDialog } from "@/components/builder/checklist-dialog"
import { ExportDialog } from "@/components/builder/export-dialog"
import { SectionCard, type DragState } from "@/components/builder/section-card"
import { SectionEditor } from "@/components/builder/section-editor"
import { Toolbar } from "@/components/builder/toolbar"
import { ResumePreview } from "@/components/resume/preview"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { countPassed, runChecks } from "@/lib/checklist"
import { createSampleResume } from "@/lib/defaults"
import {
  exportResume,
  RESUME_FORMATS,
  resumeFileStem,
  type ResumeFormat,
} from "@/lib/resume-export"
import {
  getResumeServerSnapshot,
  getResumeSnapshot,
  initResumeStore,
  replaceResume,
  resetResume,
  subscribeResume,
  updateResume,
} from "@/lib/resume-store"
import { deserializeResume } from "@/lib/storage"
import type { ResumeData, SectionKey } from "@/lib/types"
import { cn } from "@/lib/utils"

const LOCKED: SectionKey = "personal"
type Toast = { kind: "success" | "error"; text: string }

function moveSection(order: SectionKey[], from: SectionKey, to: number) {
  const list = order.filter((key) => key !== LOCKED)
  const index = list.indexOf(from)
  if (index < 0 || to < 0 || to >= list.length) return order
  const next = [...list]
  next.splice(index, 1)
  next.splice(to, 0, from)
  return [LOCKED, ...next]
}

export function ResumeBuilder() {
  const state = React.useSyncExternalStore(
    subscribeResume,
    getResumeSnapshot,
    getResumeServerSnapshot
  )
  const [collapsed, setCollapsed] = React.useState<Set<SectionKey>>(new Set())
  const [view, setView] = React.useState<"edit" | "preview">("edit")
  const [checklistOpen, setChecklistOpen] = React.useState(false)
  const [exportOpen, setExportOpen] = React.useState(false)
  const [resetOpen, setResetOpen] = React.useState(false)
  const [busy, setBusy] = React.useState<ResumeFormat | null>(null)
  const [toast, setToast] = React.useState<Toast | null>(null)
  const [drag, setDrag] = React.useState<DragState>({ from: null, over: null })

  React.useEffect(() => initResumeStore(), [])

  React.useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const checks = React.useMemo(() => {
    const list = runChecks(state)
    return { passed: countPassed(list), total: list.length }
  }, [state])

  const updateData = (updater: (data: ResumeData) => ResumeData) =>
    updateResume((prev) => ({ ...prev, data: updater(prev.data) }))

  const setOrder = (from: SectionKey, to: number) =>
    updateResume((prev) => ({
      ...prev,
      config: { ...prev.config, sectionOrder: moveSection(prev.config.sectionOrder, from, to) },
    }))

  const show = (text: string, kind: Toast["kind"] = "success") => setToast({ text, kind })

  const handleExport = async (format: ResumeFormat) => {
    setBusy(format)
    try {
      await exportResume(state, format)
      const label = RESUME_FORMATS.find((f) => f.id === format)?.label ?? format
      show(`${label} downloaded`)
      setExportOpen(false)
    } catch (error) {
      console.error(error)
      show("Couldn't create the file. Try again.", "error")
    } finally {
      setBusy(null)
    }
  }

  const handleImportFile = async (file: File) => {
    try {
      replaceResume(deserializeResume(await file.text()))
      show("Backup opened")
    } catch {
      show("That file isn't a Workflow resume backup", "error")
    }
  }

  const draggable = state.config.sectionOrder.filter((key) => key !== LOCKED)

  const sectionList = state.config.sectionOrder.map((key) => {
    const index = draggable.indexOf(key)
    const locked = key === LOCKED
    return (
      <SectionCard
        key={key}
        sectionKey={key}
        locked={locked}
        collapsed={collapsed.has(key)}
        onToggleCollapse={() =>
          setCollapsed((prev) => {
            const next = new Set(prev)
            if (next.has(key)) next.delete(key)
            else next.add(key)
            return next
          })
        }
        dragState={drag}
        canMoveUp={!locked && index > 0}
        canMoveDown={!locked && index < draggable.length - 1}
        onMoveUp={() => setOrder(key, index - 1)}
        onMoveDown={() => setOrder(key, index + 1)}
        drag={{
          onDragStart: (event) => {
            event.dataTransfer.effectAllowed = "move"
            event.dataTransfer.setData("text/plain", key)
            setDrag({ from: key, over: null })
          },
          onDragOver: (event) => {
            if (drag.from === null || drag.from === key || locked) return
            event.preventDefault()
            setDrag((prev) => (prev.over === key ? prev : { ...prev, over: key }))
          },
          onDragLeave: (event) => {
            if (event.currentTarget.contains(event.relatedTarget as Node)) return
            setDrag((prev) => ({ ...prev, over: null }))
          },
          onDrop: (event) => {
            event.preventDefault()
            const from = event.dataTransfer.getData("text/plain") as SectionKey
            if (from && !locked) setOrder(from, index)
            setDrag({ from: null, over: null })
          },
          onDragEnd: () => setDrag({ from: null, over: null }),
        }}
      >
        <SectionEditor sectionKey={key} data={state.data} onChange={updateData} />
      </SectionCard>
    )
  })

  return (
    <div className="flex flex-col">
      <AppHeader
        title="CV Builder"
        subtitle="Saved automatically in this browser"
        backHref="/"
        wide
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setChecklistOpen(true)}
              aria-label={`Quality checklist, ${checks.passed} of ${checks.total} passed`}
            >
              <ShieldCheck />
              <span className="tabular-nums">
                {checks.passed}/{checks.total}
              </span>
            </Button>
            <Button
              variant="highlight"
              size="sm"
              className="hidden lg:inline-flex"
              onClick={() => setExportOpen(true)}
            >
              <Download />
              Download
            </Button>
          </>
        }
      />
      <Toolbar
        state={state}
        onTemplateChange={(template) =>
          updateResume((prev) => ({ ...prev, config: { ...prev.config, template } }))
        }
        onAccentChange={(accent) =>
          updateResume((prev) => ({ ...prev, config: { ...prev.config, accent } }))
        }
        onImportFile={handleImportFile}
        onReset={() => setResetOpen(true)}
        onLoadSample={() => {
          replaceResume(createSampleResume())
          show("Sample resume loaded")
        }}
      />

      <div className="mx-auto grid w-full max-w-[1560px] gap-6 p-4 pb-28 lg:grid-cols-[minmax(360px,440px)_minmax(0,1fr)] lg:pb-8">
        <div className={cn("flex min-w-0 flex-col gap-3", view === "preview" && "hidden lg:flex")}>
          {sectionList}
        </div>

        <section
          aria-label="Resume preview"
          className={cn(
            "min-w-0 self-start border-2 border-foreground bg-muted/60 lg:sticky lg:top-20",
            view === "edit" && "hidden lg:block"
          )}
        >
          <div className="flex items-center justify-between border-b-2 border-foreground bg-background px-4 py-2 text-sm">
            <span className="font-semibold">Preview</span>
            <span className="text-muted-foreground">A4, matches the PDF</span>
          </div>
          <ResumePreview state={state} />
        </section>
      </div>

      {/* Phone action bar */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t-2 border-foreground bg-background px-4 pt-3 lg:hidden">
        <div role="tablist" aria-label="View" className="flex flex-1 border-2 border-foreground">
          {(["edit", "preview"] as const).map((item) => (
            <button
              key={item}
              role="tab"
              aria-selected={view === item}
              onClick={() => {
                setView(item)
                window.scrollTo({ top: 0 })
              }}
              className={cn(
                "flex h-11 flex-1 items-center justify-center gap-1.5 text-sm font-semibold",
                view === item ? "bg-foreground text-background" : "bg-background"
              )}
            >
              {item === "edit" ? <PencilLine className="size-4" /> : <Eye className="size-4" />}
              {item === "edit" ? "Edit" : "Preview"}
            </button>
          ))}
        </div>
        <Button variant="highlight" className="h-11 px-5" onClick={() => setExportOpen(true)}>
          <Download />
          Download
        </Button>
      </div>

      <ExportDialog
        open={exportOpen}
        onOpenChange={(open) => busy === null && setExportOpen(open)}
        fileStem={resumeFileStem(state)}
        busy={busy}
        onExport={handleExport}
      />
      <ChecklistDialog state={state} open={checklistOpen} onOpenChange={setChecklistOpen} />

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="w-[calc(100%-2rem)]">
          <DialogHeader className="text-left">
            <DialogTitle>Start over?</DialogTitle>
            <DialogDescription>
              This clears the resume saved in this browser. Download a backup
              first if you want to keep it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Keep editing
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetResume()
                setResetOpen(false)
                show("Started a blank resume")
              }}
            >
              Clear resume
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-6">
          <div
            role="status"
            className={cn(
              "border-2 border-foreground px-4 py-2.5 text-sm font-semibold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
              toast.kind === "success"
                ? "bg-foreground text-background"
                : "bg-destructive text-destructive-foreground"
            )}
          >
            {toast.text}
          </div>
        </div>
      ) : null}
    </div>
  )
}
