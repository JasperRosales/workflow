import type { Metadata } from "next"

import { AppHeader } from "@/components/app-header"
import { Footer } from "@/components/footer"
import { ResumeAnalyzer } from "@/components/resume-analyzer"

export const metadata: Metadata = { title: "Resume Analyzer" }

export default function AnalyzerPage() {
  return (
    <div className="paper-grid flex min-h-svh flex-col">
      <AppHeader
        title="Resume Analyzer"
        subtitle="See how applicant tracking systems read your resume"
        backHref="/"
      />
      <ResumeAnalyzer />
      <Footer />
    </div>
  )
}
