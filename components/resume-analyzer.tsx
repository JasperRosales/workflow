"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import {
  BarChart3,
  CircleCheck,
  FileDown,
  FileText,
  LoaderCircle,
  PencilLine,
  RefreshCw,
  Sparkles,
} from "lucide-react"

import type { AnalysisResult } from "@/lib/types"
import { exportReport, type ReportFormat } from "@/lib/report-export"

import { UploadZone } from "@/components/upload-zone"
import { Button, buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

const ResultsView = dynamic(
  () => import("@/components/results-view").then((mod) => mod.ResultsView),
  { loading: () => <ResultsViewLoading /> }
)

type Status =
  "idle" | "uploading" | "parsing" | "analyzing" | "success" | "error"

const STEPS = [
  { key: "uploading", label: "Uploading resume..." },
  { key: "parsing", label: "Extracting text..." },
  { key: "analyzing", label: "Running ATS analysis..." },
] as const

const PLACEHOLDER_HIGHLIGHTS = [
  "ATS compatibility score",
  "Keyword match analysis",
  "Missing skills & skill gaps",
  "Formatting & grammar fixes",
  "Resume rewrites & interview tips",
]

function ResultsPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center gap-6 border-2 border-dashed border-foreground/50 bg-background/70 p-6 text-center sm:p-12 lg:min-h-[32rem]">
      <span className="flex size-14 items-center justify-center border-2 border-foreground bg-primary/10 text-primary">
        <BarChart3 className="size-7" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-bold">
          Your report shows up here
        </h2>
        <p className="mx-auto max-w-md text-sm text-pretty text-muted-foreground">
          Upload a PDF or Word resume and press{" "}
          <span className="font-semibold text-foreground">Analyze resume</span>.
          You can download the full report as a PDF afterwards.
        </p>
      </div>
      <ul className="flex max-w-md flex-wrap items-center justify-center gap-2">
        {PLACEHOLDER_HIGHLIGHTS.map((item) => (
          <li
            key={item}
            className="flex items-center gap-1.5 bg-muted px-2.5 py-1 text-xs"
          >
            <CircleCheck className="size-3.5 text-success" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ResultsViewLoading() {
  return (
    <div className="flex min-h-[32rem] flex-col gap-6">
      <div className="flex items-center gap-6">
        <Skeleton className="size-36" />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-56 w-full" />
    </div>
  )
}

export function ResumeAnalyzer() {
  const [file, setFile] = React.useState<File | null>(null)
  const [jobDescription, setJobDescription] = React.useState("")
  const [status, setStatus] = React.useState<Status>("idle")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [result, setResult] = React.useState<AnalysisResult | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [downloading, setDownloading] = React.useState<ReportFormat | null>(null)
  const reportRef = React.useRef<HTMLElement>(null)

  const busy =
    status === "uploading" || status === "parsing" || status === "analyzing"

  async function handleAnalyze() {
    if (!file || busy) return

    setStatus("uploading")
    setActiveIndex(0)
    setError(null)
    setResult(null)

    const formData = new FormData()
    formData.append("file", file)
    if (jobDescription.trim())
      formData.append("jobDescription", jobDescription.trim())

    try {
      setActiveIndex(1)
      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setStatus("error")
        setError(
          data?.error ??
            "Something went wrong while analyzing your resume. Please try again."
        )
        return
      }

      setActiveIndex(2)
      setStatus("success")
      setResult(data as AnalysisResult)
      // On phones the report renders below the form; bring it into view.
      if (window.matchMedia("(max-width: 1023px)").matches)
        window.setTimeout(
          () => reportRef.current?.scrollIntoView({ behavior: "smooth" }),
          150
        )
    } catch {
      setStatus("error")
      setError("Network error. Please check your connection and try again.")
    }
  }

  function handleReset() {
    setFile(null)
    setJobDescription("")
    setStatus("idle")
    setResult(null)
    setError(null)
  }

  async function handleDownload(format: ReportFormat) {
    if (!result || downloading) return
    setDownloading(format)
    try {
      await exportReport(result, format)
    } catch (err) {
      console.error(err)
      setError("Couldn't create the report file. Try again.")
    } finally {
      setDownloading(null)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <p className="max-w-2xl text-sm text-pretty text-muted-foreground sm:text-base">
        Get an ATS score, missing keywords, grammar fixes and rewrite ideas.
        Add a job description to see how well you match it. Your file is
        analyzed by Google Gemini and isn&apos;t stored.
      </p>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[380px_minmax(0,1fr)] xl:gap-8">
        <aside className="lg:sticky lg:top-24">
          <div className="flex flex-col gap-5 border-2 border-foreground bg-card p-4 shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] sm:p-6">
            <UploadZone file={file} onFileChange={setFile} disabled={busy} />

            <div className="flex flex-col gap-2">
              <Label htmlFor="job-description">
                Job description{" "}
                <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="job-description"
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
                disabled={busy}
                placeholder="Paste the job description to compare your resume against it and get a tailored match score..."
                rows={5}
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                onClick={handleAnalyze}
                disabled={!file || busy}
                size="lg"
                variant="highlight"
                className="flex-1"
              >
                {busy ? (
                  <>
                    <LoaderCircle className="animate-spin" />
                    {STEPS[activeIndex]?.label ?? "Analyzing..."}
                  </>
                ) : (
                  <>
                    <Sparkles />
                    Analyze resume
                  </>
                )}
              </Button>
              {result && (
                <Button variant="outline" size="lg" onClick={handleReset}>
                  <RefreshCw />
                  New analysis
                </Button>
              )}
            </div>

            {busy && (
              <ol className="flex flex-col gap-1.5">
                {STEPS.map((step, index) => (
                  <li
                    key={step.key}
                    className="flex items-center gap-2 text-sm"
                    aria-current={index === activeIndex ? "step" : undefined}
                  >
                    {index < activeIndex ? (
                      <CircleCheck className="size-4 text-emerald-500" />
                    ) : index === activeIndex ? (
                      <LoaderCircle className="size-4 animate-spin text-primary" />
                    ) : (
                      <span className="size-4 border-2 border-border" />
                    )}
                    <span
                      className={
                        index === activeIndex
                          ? "text-foreground"
                          : index < activeIndex
                            ? "text-muted-foreground"
                            : "text-muted-foreground/60"
                      }
                    >
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>
            )}

            {status === "error" && error && (
              <div role="alert" className="border-2 border-destructive/40 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
        </aside>

        <section ref={reportRef} className="flex min-w-0 scroll-mt-20 flex-col gap-4">
          {result ? (
            <>
              <div className="flex flex-col gap-3 border-2 border-foreground bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h2 className="font-heading text-lg font-bold">Your report</h2>
                  <p className="truncate text-sm text-muted-foreground">
                    {result.fileName}, {result.wordCount} words
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="highlight"
                    size="sm"
                    className="flex-1 sm:flex-none"
                    disabled={downloading !== null}
                    onClick={() => handleDownload("pdf")}
                  >
                    {downloading === "pdf" ? <LoaderCircle className="animate-spin" /> : <FileDown />}
                    PDF report
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 sm:flex-none"
                    disabled={downloading !== null}
                    onClick={() => handleDownload("md")}
                  >
                    <FileText />
                    Markdown
                  </Button>
                  <Link
                    href="/builder"
                    className={buttonVariants({ variant: "outline", size: "sm", className: "w-full sm:w-auto" })}
                  >
                    <PencilLine />
                    Open CV Builder
                  </Link>
                </div>
              </div>
              <ResultsView result={result} />
            </>
          ) : (
            <ResultsPlaceholder />
          )}
        </section>
      </div>
    </div>
  )
}
