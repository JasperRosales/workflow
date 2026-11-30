"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { AppHeader } from "@/components/app-header"
import { Footer } from "@/components/footer"
import { HeroSheet } from "@/components/home/hero-sheet"
import {
  AnalyzerIcon,
  CitationIcon,
  CvBuilderIcon,
  DetectorIcon,
  PdfIcon,
} from "@/components/tool-icons"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Category = "Work" | "Academic" | "Others"

const TOOLS: {
  href: string | null
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  tags: string[]
  category: Category
}[] = [
  {
    href: "/builder",
    icon: CvBuilderIcon,
    title: "CV Builder",
    description: "Fill in a form, watch your resume take shape, then download it.",
    tags: ["PDF", "Word", "Plain text"],
    category: "Work",
  },
  {
    href: "/analyzer",
    icon: AnalyzerIcon,
    title: "Resume Analyzer",
    description: "Upload a resume to get an ATS score, missing keywords and rewrites.",
    tags: ["ATS score", "PDF report"],
    category: "Work",
  },
  {
    href: "/tools",
    icon: DetectorIcon,
    title: "Writing tools",
    description: "Detect AI text, paraphrase, write essays, fix grammar and summarize.",
    tags: ["5 tools", "Word export"],
    category: "Academic",
  },
  {
    href: null,
    icon: CitationIcon,
    title: "Citation Generator",
    description: "Cite books, articles and websites in APA, MLA and more.",
    tags: [],
    category: "Academic",
  },
  {
    href: null,
    icon: PdfIcon,
    title: "PDF Converter",
    description: "Turn documents into PDFs and back again.",
    tags: [],
    category: "Others",
  },
]

const FILTERS = ["All", "Work", "Academic", "Others"] as const

export default function Home() {
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]>("All")
  const visible =
    filter === "All" ? TOOLS : TOOLS.filter((t) => t.category === filter)

  return (
    <div className="paper-grid flex min-h-svh flex-col">
      <AppHeader title="Workflow" subtitle="Free tools for resumes and writing" />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-10 pb-16 sm:px-6 sm:pt-14 lg:px-8">
        <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div className="max-w-2xl">
            <h2 className="font-heading text-[2.4rem] leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl">
              Get your resume ready to send.
            </h2>
            <p className="mt-4 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
              Build a CV, check how applicant tracking systems read it, and
              tidy up the writing around it. Free, with nothing to install.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/builder"
                className={cn(buttonVariants({ variant: "highlight", size: "lg" }))}
              >
                Build my resume
              </Link>
              <Link
                href="/analyzer"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                Check an existing resume
              </Link>
            </div>
          </div>
          <HeroSheet />
        </section>

        <section className="mt-16" aria-labelledby="tools-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="tools-heading" className="font-heading text-2xl font-bold">
              All tools
            </h2>
            <div
              role="tablist"
              aria-label="Filter tools"
              className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
            >
              {FILTERS.map((item) => (
                <button
                  key={item}
                  role="tab"
                  aria-selected={filter === item}
                  onClick={() => setFilter(item)}
                  className={cn(
                    "h-9 shrink-0 border-2 border-foreground px-4 text-sm font-semibold transition-all",
                    filter === item
                      ? "bg-foreground text-background"
                      : "bg-background shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-muted"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((tool) => (
              <li key={tool.title}>
                <ToolCard {...tool} />
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />
    </div>
  )
}

function ToolCard({
  href,
  icon: Icon,
  title,
  description,
  tags,
}: (typeof TOOLS)[number]) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <Icon className="size-12 shrink-0" />
        {href ? (
          <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        ) : (
          <span className="border-2 border-dashed border-foreground/40 px-2 py-0.5 text-xs font-semibold text-muted-foreground">
            Coming soon
          </span>
        )}
      </div>
      <h3 className="font-heading mt-4 text-xl font-bold">{title}</h3>
      <p className="mt-1 text-sm text-pretty text-muted-foreground">{description}</p>
      {tags.length ? (
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {tags.map((tag) => (
            <li key={tag} className="bg-muted px-2 py-0.5 text-xs font-medium">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  )

  const base = "group flex h-full flex-col border-2 border-foreground bg-card p-5"
  if (!href)
    return (
      <div className={cn(base, "border-dashed bg-card/70")} aria-disabled>
        {body}
      </div>
    )
  return (
    <Link
      href={href}
      className={cn(
        base,
        "shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_0px_rgba(0,0,0,1)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      )}
    >
      {body}
    </Link>
  )
}
