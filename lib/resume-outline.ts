import { ACCENT_MAP, SECTIONS } from "@/lib/constants"
import { formatDateRange, joinNonEmpty } from "@/lib/format"
import type { ResumeData, ResumeState, SectionKey } from "@/lib/types"

/**
 * A format-neutral view of a resume. The text, Word and PDF exporters all
 * read from this so every download contains the same content in the same
 * order as the live preview.
 */
export interface OutlineEntry {
  title: string
  subtitle: string
  dates: string
  text: string
  bullets: string[]
  link?: ContactItem
}

export interface OutlineGroup {
  label: string
  values: string
}

export interface OutlineSection {
  key: SectionKey
  title: string
  paragraph: string
  entries: OutlineEntry[]
  groups: OutlineGroup[]
}

export interface ContactItem {
  text: string
  href?: string
}

export interface ResumeOutline {
  name: string
  jobTitle: string
  contacts: ContactItem[]
  sections: OutlineSection[]
  accent: string
  template: ResumeState["config"]["template"]
}

const clean = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean)

export function hasSectionContent(key: SectionKey, data: ResumeData): boolean {
  switch (key) {
    case "summary":
      return data.summary.trim().length > 0
    case "work":
      return data.work.some((e) => e.company.trim() || e.position.trim())
    case "education":
      return data.education.some((e) => e.school.trim() || e.degree.trim())
    case "projects":
      return data.projects.some((e) => e.name.trim())
    case "leadership":
      return data.leadership.some((e) => e.organization.trim() || e.role.trim())
    case "other":
      return data.other.some((g) => g.values.some((v) => v.trim()))
    default:
      return true
  }
}

/** Heading printed on the resume itself (editor labels can differ). */
export function sectionHeading(key: SectionKey): string {
  return key === "other" ? "Additional Information" : SECTIONS[key].label
}

export function withProtocol(url: string): string {
  const trimmed = url.trim()
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function contactItems(personal: ResumeData["personal"]): ContactItem[] {
  const items: ContactItem[] = []
  const email = personal.email.trim()
  const phone = personal.phone.trim()
  if (email) items.push({ text: email, href: `mailto:${email}` })
  if (phone) items.push({ text: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` })
  if (personal.location.trim()) items.push({ text: personal.location.trim() })
  if (personal.website.trim())
    items.push({
      text: personal.website.trim(),
      href: withProtocol(personal.website),
    })
  return items
}

function sectionEntries(key: SectionKey, data: ResumeData): OutlineSection {
  const base: OutlineSection = {
    key,
    title: sectionHeading(key),
    paragraph: "",
    entries: [],
    groups: [],
  }
  switch (key) {
    case "summary":
      return { ...base, paragraph: data.summary.trim() }
    case "work":
      return {
        ...base,
        entries: data.work
          .filter((e) => e.company.trim() || e.position.trim())
          .map((e) => ({
            title: e.position.trim() || e.company.trim(),
            subtitle: e.position.trim()
              ? joinNonEmpty([e.company, e.location], ", ")
              : e.location.trim(),
            dates: formatDateRange(e.startDate, e.endDate, e.current),
            text: "",
            bullets: clean(e.bullets),
          })),
      }
    case "education":
      return {
        ...base,
        entries: data.education
          .filter((e) => e.school.trim() || e.degree.trim())
          .map((e) => {
            const degree = joinNonEmpty([e.degree, e.fieldOfStudy], " in ")
            return {
              title: e.school.trim() || degree,
              subtitle: joinNonEmpty(
                [e.school.trim() ? degree : "", e.location],
                ", "
              ),
              dates: formatDateRange(e.startDate, e.endDate, e.current),
              text: e.details.trim(),
              bullets: [],
            }
          }),
      }
    case "projects":
      return {
        ...base,
        entries: data.projects
          .filter((e) => e.name.trim())
          .map((e) => ({
            title: e.name.trim(),
            subtitle: e.techStack.trim(),
            link: e.link.trim()
              ? { text: e.link.trim(), href: withProtocol(e.link) }
              : undefined,
            dates: "",
            text: e.description.trim(),
            bullets: clean(e.bullets),
          })),
      }
    case "leadership":
      return {
        ...base,
        entries: data.leadership
          .filter((e) => e.organization.trim() || e.role.trim())
          .map((e) => ({
            title: e.role.trim() || e.organization.trim(),
            subtitle: e.role.trim()
              ? joinNonEmpty([e.organization, e.location], ", ")
              : e.location.trim(),
            dates: formatDateRange(e.startDate, e.endDate, e.current),
            text: "",
            bullets: clean(e.bullets),
          })),
      }
    case "other":
      return {
        ...base,
        groups: data.other
          .map((g) => ({ label: g.label.trim(), values: clean(g.values).join(", ") }))
          .filter((g) => g.values),
      }
    default:
      return base
  }
}

export function buildOutline(state: ResumeState): ResumeOutline {
  const { data, config } = state
  return {
    name: data.personal.fullName.trim(),
    jobTitle: data.personal.jobTitle.trim(),
    contacts: contactItems(data.personal),
    accent: ACCENT_MAP[config.accent]?.color ?? "#334155",
    template: config.template,
    sections: config.sectionOrder
      .filter((key) => key !== "personal" && hasSectionContent(key, data))
      .map((key) => sectionEntries(key, data)),
  }
}

/** ATS-safe plain text: no columns, no symbols a parser could choke on. */
export function outlineToText(outline: ResumeOutline): string {
  const out: string[] = []
  if (outline.name) out.push(outline.name.toUpperCase())
  if (outline.jobTitle) out.push(outline.jobTitle)
  if (outline.contacts.length)
    out.push(outline.contacts.map((c) => c.text).join(" | "))

  for (const section of outline.sections) {
    out.push("", section.title.toUpperCase())
    if (section.paragraph) out.push(section.paragraph)
    section.entries.forEach((entry, index) => {
      if (index > 0) out.push("")
      out.push(entry.title)
      const meta = joinNonEmpty(
        [entry.subtitle, entry.link?.text, entry.dates],
        " | "
      )
      if (meta) out.push(meta)
      if (entry.text) out.push(entry.text)
      entry.bullets.forEach((b) => out.push(`- ${b}`))
    })
    section.groups.forEach((g) =>
      out.push(g.label ? `${g.label}: ${g.values}` : g.values)
    )
  }
  return out.join("\n").trim() + "\n"
}
