"use client"

import {
  EducationSection,
  PersonalSection,
  SummarySection,
  WorkSection,
} from "@/components/editor/sections-core"
import {
  LeadershipSection,
  OtherSection,
  ProjectsSection,
} from "@/components/editor/sections-extra"
import type { ResumeData, SectionKey } from "@/lib/types"

/** Renders the form for one resume section and writes changes back. */
export function SectionEditor({
  sectionKey,
  data,
  onChange,
}: {
  sectionKey: SectionKey
  data: ResumeData
  onChange: (updater: (data: ResumeData) => ResumeData) => void
}) {
  const set =
    <K extends keyof ResumeData>(key: K) =>
    (value: ResumeData[K]) =>
      onChange((prev) => ({ ...prev, [key]: value }))

  switch (sectionKey) {
    case "personal":
      return <PersonalSection value={data.personal} onChange={set("personal")} />
    case "summary":
      return <SummarySection value={data.summary} onChange={set("summary")} />
    case "work":
      return <WorkSection value={data.work} onChange={set("work")} />
    case "education":
      return <EducationSection value={data.education} onChange={set("education")} />
    case "projects":
      return <ProjectsSection value={data.projects} onChange={set("projects")} />
    case "leadership":
      return <LeadershipSection value={data.leadership} onChange={set("leadership")} />
    case "other":
      return <OtherSection value={data.other} onChange={set("other")} />
    default:
      return null
  }
}
