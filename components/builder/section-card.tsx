"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, LockIcon } from "lucide-react"

import { DragHandle } from "@/components/editor/fields"
import { Button } from "@/components/ui/button"
import { SECTIONS } from "@/lib/constants"
import type { SectionKey } from "@/lib/types"
import { cn } from "@/lib/utils"

export interface DragState {
  from: SectionKey | null
  over: SectionKey | null
}

export interface DragHandlers {
  onDragStart: (event: React.DragEvent) => void
  onDragOver: (event: React.DragEvent) => void
  onDragLeave: (event: React.DragEvent) => void
  onDrop: (event: React.DragEvent) => void
  onDragEnd: () => void
}

export function SectionCard({
  sectionKey,
  collapsed,
  onToggleCollapse,
  dragState,
  drag,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  locked,
  children,
}: {
  sectionKey: SectionKey
  collapsed: boolean
  onToggleCollapse: () => void
  dragState: DragState
  drag: DragHandlers
  onMoveUp: () => void
  onMoveDown: () => void
  canMoveUp: boolean
  canMoveDown: boolean
  locked: boolean
  children: React.ReactNode
}) {
  const meta = SECTIONS[sectionKey]
  const isDragging = dragState.from === sectionKey
  const isOver = dragState.from !== null && dragState.over === sectionKey

  return (
    <div
      className={cn(
        "border-2 border-foreground bg-card shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all",
        isOver && "outline-3 outline-offset-2 outline-highlight",
        isDragging && "opacity-40"
      )}
      onDragOver={drag.onDragOver}
      onDragLeave={drag.onDragLeave}
      onDrop={drag.onDrop}
    >
      <div className="flex items-center gap-1 p-1.5 pl-2">
        {locked ? (
          <span
            className="hidden size-6 shrink-0 items-center justify-center sm:flex"
            title="Always first"
          >
            <LockIcon className="size-3.5 text-muted-foreground/60" />
          </span>
        ) : (
          <DragHandle
            draggable
            className="hidden sm:inline-flex"
            onDragStart={drag.onDragStart}
            onDragEnd={drag.onDragEnd}
          />
        )}
        <button
          type="button"
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 px-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
        >
          <span className="min-w-0 flex-1">
            <span className="font-heading block truncate text-base font-bold">
              {meta.label}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {meta.description}
            </span>
          </span>
          <ChevronDownIcon
            className={cn(
              "size-5 shrink-0 text-muted-foreground transition-transform",
              collapsed && "-rotate-90"
            )}
          />
        </button>
        {!locked ? (
          <div className="flex shrink-0 items-center border-l-2 border-foreground/10 pl-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Move ${meta.label} up`}
              disabled={!canMoveUp}
              onClick={onMoveUp}
            >
              <ArrowUpIcon />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Move ${meta.label} down`}
              disabled={!canMoveDown}
              onClick={onMoveDown}
            >
              <ArrowDownIcon />
            </Button>
          </div>
        ) : null}
      </div>
      {!collapsed ? (
        <div className="border-t-2 border-foreground/10 p-3 sm:p-4">{children}</div>
      ) : null}
    </div>
  )
}
