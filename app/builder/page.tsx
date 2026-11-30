import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { ResumeBuilder } from "@/components/resume-builder"

export const metadata: Metadata = { title: "CV Builder" }

export default function BuilderPage() {
  return (
    <div className="paper-grid flex min-h-svh flex-col">
      <ResumeBuilder />
      <div className="hidden lg:block">
        <Footer />
      </div>
    </div>
  )
}
