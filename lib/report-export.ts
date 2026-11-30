import { createElement } from "react"

import { downloadBlob, downloadText, toFileStem } from "@/lib/download"
import { buildReportMarkdown } from "@/lib/report"
import type { AnalysisResult } from "@/lib/types"

export type ReportFormat = "pdf" | "md"

export async function exportReport(
  result: AnalysisResult,
  format: ReportFormat
): Promise<void> {
  const stem = `${toFileStem(result.fileName, "resume")}-analysis`
  if (format === "md") {
    return downloadText(buildReportMarkdown(result), `${stem}.md`, "text/markdown")
  }
  const [{ pdf }, { ReportPdf }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/report/report-pdf"),
  ])
  const element = createElement(ReportPdf, { result })
  const blob = await pdf(element as unknown as Parameters<typeof pdf>[0]).toBlob()
  downloadBlob(blob, `${stem}.pdf`)
}
