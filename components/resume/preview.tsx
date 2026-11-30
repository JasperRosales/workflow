"use client"

import * as React from "react"

import {
  buildOutline,
  type OutlineEntry,
  type OutlineSection,
  type ResumeOutline,
} from "@/lib/resume-outline"
import type { ResumeState } from "@/lib/types"

/** A4 at 96 dpi. Sizes below are the PDF's point sizes x 4/3. */
const PAGE_WIDTH = 794
const PAGE_HEIGHT = 1123
const pt = (value: number) => `${(value * 4) / 3}px`

const INK = "#111827"
const BODY = "#1f2937"
const MUTED = "#4b5563"
const FAINT = "#6b7280"

function Entry({
  entry,
  accent,
  classic,
}: {
  entry: OutlineEntry
  accent: string
  classic: boolean
}) {
  return (
    <div style={{ marginBottom: pt(8) }}>
      <div className="flex items-start justify-between">
        <h3
          className="min-w-0 flex-1 font-bold"
          style={{ color: INK, fontSize: pt(classic ? 11 : 10.5) }}
        >
          {entry.title}
        </h3>
        {entry.dates ? (
          <span
            className="shrink-0 whitespace-nowrap"
            style={{ color: FAINT, fontSize: pt(8.8), paddingLeft: pt(10) }}
          >
            {entry.dates}
          </span>
        ) : null}
      </div>
      {entry.subtitle || entry.link ? (
        <p
          style={{
            color: MUTED,
            fontSize: pt(9.2),
            fontStyle: classic ? "italic" : undefined,
          }}
        >
          {entry.subtitle}
          {entry.subtitle && entry.link ? "  |  " : ""}
          {entry.link ? <span style={{ color: accent }}>{entry.link.text}</span> : null}
        </p>
      ) : null}
      {entry.text ? <p style={{ marginTop: pt(2) }}>{entry.text}</p> : null}
      {entry.bullets.map((bullet, i) => (
        <div key={i} className="flex" style={{ marginTop: pt(2) }}>
          <span className="shrink-0" style={{ width: pt(11), color: accent }}>
            {"•"}
          </span>
          <span className="min-w-0 flex-1">{bullet}</span>
        </div>
      ))}
    </div>
  )
}

function Section({
  section,
  accent,
  classic,
}: {
  section: OutlineSection
  accent: string
  classic: boolean
}) {
  return (
    <section style={{ marginBottom: pt(12) }}>
      <h2
        className="font-bold uppercase"
        style={{
          color: accent,
          fontSize: pt(classic ? 11 : 9.5),
          letterSpacing: pt(classic ? 0.6 : 1.2),
          marginBottom: pt(6),
          paddingBottom: pt(3),
          borderBottom: `${pt(classic ? 0.6 : 1.4)} solid ${classic ? "#cbd5e1" : accent}`,
        }}
      >
        {section.title}
      </h2>
      {section.paragraph ? <p>{section.paragraph}</p> : null}
      {section.entries.map((entry, i) => (
        <Entry key={i} entry={entry} accent={accent} classic={classic} />
      ))}
      {section.groups.map((group, i) => (
        <p key={i} style={{ marginBottom: pt(2.5) }}>
          {group.label ? (
            <span className="font-bold" style={{ color: INK }}>
              {group.label}:{" "}
            </span>
          ) : null}
          {group.values}
        </p>
      ))}
    </section>
  )
}

function Sheet({ outline }: { outline: ResumeOutline }) {
  const classic = outline.template === "classic"
  const { accent } = outline
  return (
    <div
      className="bg-white"
      style={{
        width: PAGE_WIDTH,
        minHeight: PAGE_HEIGHT,
        padding: `${pt(42)} ${pt(46)} ${pt(48)}`,
        color: BODY,
        fontSize: pt(classic ? 10.5 : 10),
        lineHeight: 1.42,
        fontFamily: classic
          ? '"Times New Roman", Times, serif'
          : 'Helvetica, Arial, "Liberation Sans", sans-serif',
      }}
    >
      <header
        className={classic ? "" : "text-center"}
        style={{
          marginBottom: pt(16),
          ...(classic
            ? { borderBottom: `${pt(1.2)} solid ${INK}`, paddingBottom: pt(10) }
            : {}),
        }}
      >
        <h1
          className="leading-tight font-bold"
          style={{ color: INK, fontSize: pt(classic ? 25 : 23) }}
        >
          {outline.name || "Your Name"}
        </h1>
        {outline.jobTitle ? (
          <p
            style={{
              color: accent,
              fontSize: pt(12),
              marginTop: pt(3),
              fontStyle: classic ? "italic" : undefined,
            }}
          >
            {outline.jobTitle}
          </p>
        ) : null}
        {outline.contacts.length ? (
          <p style={{ color: MUTED, fontSize: pt(8.8), marginTop: pt(6) }}>
            {outline.contacts.map((c) => c.text).join("  |  ")}
          </p>
        ) : null}
      </header>
      {outline.sections.map((section) => (
        <Section key={section.key} section={section} accent={accent} classic={classic} />
      ))}
    </div>
  )
}

export function ResumePreview({ state }: { state: ResumeState }) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const pageRef = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(0.5)
  const [pageHeight, setPageHeight] = React.useState(PAGE_HEIGHT)
  const outline = React.useMemo(() => buildOutline(state), [state])

  // ResizeObserver (not window resize) so the preview rescales when its
  // panel is shown again on mobile or the sidebar changes width.
  React.useLayoutEffect(() => {
    const container = containerRef.current
    const page = pageRef.current
    if (!container || !page) return
    const update = () => {
      const width = container.clientWidth
      if (width > 0) setScale(Math.min(1, (width - 32) / PAGE_WIDTH))
      setPageHeight(page.offsetHeight)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    observer.observe(page)
    return () => observer.disconnect()
  }, [])

  // offsetHeight includes the 2px border on each side.
  const breaks = Math.max(0, Math.ceil((pageHeight - 4) / PAGE_HEIGHT) - 1)

  return (
    <div ref={containerRef} className="flex justify-center px-4 py-5">
      <div
        style={{ width: PAGE_WIDTH * scale, height: pageHeight * scale }}
        className="relative shrink-0"
      >
        <div
          ref={pageRef}
          className="absolute top-0 left-0 origin-top-left border-2 border-foreground shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
          style={{ width: PAGE_WIDTH, transform: `scale(${scale})` }}
        >
          <Sheet outline={outline} />
          {Array.from({ length: breaks }, (_, i) => (
            <div
              key={i}
              aria-hidden
              className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-red-400"
              style={{ top: PAGE_HEIGHT * (i + 1) }}
            >
              <span className="absolute right-2 -top-7 bg-red-50 px-2 py-0.5 text-base font-semibold text-red-600">
                Page {i + 2} starts here
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
