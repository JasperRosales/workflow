import { createElement } from "react"

import { downloadBlob, downloadText, toFileStem } from "@/lib/download"
import { buildOutline, outlineToText } from "@/lib/resume-outline"
import { serializeResume } from "@/lib/storage"
import type { ResumeState } from "@/lib/types"

export type ResumeFormat = "pdf" | "docx" | "txt" | "json"

export const RESUME_FORMATS: {
  id: ResumeFormat
  label: string
  ext: string
  description: string
}[] = [
  {
    id: "pdf",
    label: "PDF",
    ext: ".pdf",
    description: "Best for sending to employers and printing.",
  },
  {
    id: "docx",
    label: "Word document",
    ext: ".docx",
    description: "Editable in Word or Google Docs. Some job portals ask for it.",
  },
  {
    id: "txt",
    label: "Plain text",
    ext: ".txt",
    description: "Paste into online application forms without broken formatting.",
  },
  {
    id: "json",
    label: "Backup file",
    ext: ".json",
    description: "Open it here later to keep editing on another device.",
  },
]

export function resumeFileStem(state: ResumeState): string {
  const name = toFileStem(state.data.personal.fullName, "")
  return name ? `${name}-Resume` : "Resume"
}

async function renderPdf(state: ResumeState): Promise<Blob> {
  const [{ pdf }, { ResumePdf }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/resume/resume-pdf"),
  ])
  const element = createElement(ResumePdf, { outline: buildOutline(state) })
  return pdf(element as unknown as Parameters<typeof pdf>[0]).toBlob()
}

export async function exportResume(
  state: ResumeState,
  format: ResumeFormat
): Promise<void> {
  const stem = resumeFileStem(state)
  switch (format) {
    case "pdf":
      return downloadBlob(await renderPdf(state), `${stem}.pdf`)
    case "docx": {
      const { resumeToDocx } = await import("@/lib/export-docx")
      return downloadBlob(await resumeToDocx(buildOutline(state)), `${stem}.docx`)
    }
    case "txt":
      return downloadText(outlineToText(buildOutline(state)), `${stem}.txt`)
    case "json":
      return downloadText(serializeResume(state), `${stem}.json`, "application/json")
  }
}
