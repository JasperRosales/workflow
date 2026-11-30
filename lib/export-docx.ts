import type { ResumeOutline } from "@/lib/resume-outline"

type Docx = typeof import("docx")
type Child = import("docx").Paragraph

const PAGE = { width: 11906, height: 16838, margin: 1000 } // A4, twips
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2
const INK = "1F2937"
const MUTED = "4B5563"

function hex(color: string): string {
  return color.replace("#", "").toUpperCase()
}

function baseDocument(
  docx: Docx,
  font: string,
  meta: { title: string; creator: string; description: string },
  children: Child[]
) {
  return new docx.Document({
    title: meta.title,
    creator: meta.creator,
    description: meta.description,
    styles: {
      default: {
        document: { run: { font, size: 21, color: INK } },
      },
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            {
              level: 0,
              format: docx.LevelFormat.BULLET,
              text: "•",
              alignment: docx.AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 240 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE.width, height: PAGE.height },
            margin: {
              top: PAGE.margin,
              bottom: PAGE.margin,
              left: PAGE.margin,
              right: PAGE.margin,
            },
          },
        },
        children,
      },
    ],
  })
}

function link(docx: Docx, text: string, href: string | undefined, color: string) {
  const run = new docx.TextRun({ text, color, size: 19 })
  return href ? new docx.ExternalHyperlink({ link: href, children: [run] }) : run
}

export async function resumeToDocx(outline: ResumeOutline): Promise<Blob> {
  const docx = await import("docx")
  const classic = outline.template === "classic"
  const accent = hex(outline.accent)
  const align = classic ? docx.AlignmentType.LEFT : docx.AlignmentType.CENTER
  const children: Child[] = []

  children.push(
    new docx.Paragraph({
      alignment: align,
      children: [new docx.TextRun({ text: outline.name, bold: true, size: 44 })],
    })
  )
  if (outline.jobTitle)
    children.push(
      new docx.Paragraph({
        alignment: align,
        spacing: { before: 40 },
        children: [
          new docx.TextRun({ text: outline.jobTitle, color: accent, size: 25 }),
        ],
      })
    )
  if (outline.contacts.length) {
    const runs: (import("docx").TextRun | import("docx").ExternalHyperlink)[] = []
    outline.contacts.forEach((c, i) => {
      if (i > 0) runs.push(new docx.TextRun({ text: "  |  ", color: MUTED, size: 19 }))
      runs.push(link(docx, c.text, c.href, MUTED))
    })
    children.push(
      new docx.Paragraph({ alignment: align, spacing: { before: 80 }, children: runs })
    )
  }

  for (const section of outline.sections) {
    children.push(
      new docx.Paragraph({
        spacing: { before: 280, after: 100 },
        border: {
          bottom: {
            style: docx.BorderStyle.SINGLE,
            size: classic ? 4 : 10,
            color: classic ? "CBD5E1" : accent,
            space: 2,
          },
        },
        children: [
          new docx.TextRun({
            text: section.title.toUpperCase(),
            bold: true,
            color: accent,
            size: 20,
            characterSpacing: 20,
          }),
        ],
      })
    )
    if (section.paragraph)
      children.push(new docx.Paragraph({ text: section.paragraph }))

    section.entries.forEach((entry, index) => {
      children.push(
        new docx.Paragraph({
          spacing: { before: index === 0 ? 0 : 160 },
          tabStops: [{ type: docx.TabStopType.RIGHT, position: CONTENT_WIDTH }],
          keepNext: true,
          children: [
            new docx.TextRun({ text: entry.title, bold: true, size: 22 }),
            ...(entry.dates
              ? [new docx.TextRun({ text: `\t${entry.dates}`, color: MUTED, size: 19 })]
              : []),
          ],
        })
      )
      if (entry.subtitle || entry.link) {
        const runs: (import("docx").TextRun | import("docx").ExternalHyperlink)[] = []
        if (entry.subtitle)
          runs.push(new docx.TextRun({ text: entry.subtitle, color: MUTED, size: 19, italics: classic }))
        if (entry.link) {
          if (entry.subtitle) runs.push(new docx.TextRun({ text: "  |  ", color: MUTED, size: 19 }))
          runs.push(link(docx, entry.link.text, entry.link.href, accent))
        }
        children.push(new docx.Paragraph({ keepNext: true, children: runs }))
      }
      if (entry.text)
        children.push(new docx.Paragraph({ spacing: { before: 40 }, text: entry.text }))
      entry.bullets.forEach((bullet) =>
        children.push(
          new docx.Paragraph({
            numbering: { reference: "bullets", level: 0 },
            spacing: { before: 30 },
            text: bullet,
          })
        )
      )
    })

    section.groups.forEach((group) =>
      children.push(
        new docx.Paragraph({
          spacing: { after: 40 },
          children: [
            ...(group.label
              ? [new docx.TextRun({ text: `${group.label}: `, bold: true })]
              : []),
            new docx.TextRun({ text: group.values }),
          ],
        })
      )
    )
  }

  const doc = baseDocument(
    docx,
    classic ? "Georgia" : "Calibri",
    {
      title: `${outline.name || "Resume"} - Resume`,
      creator: outline.name || "Workflow CV Builder",
      description: outline.jobTitle,
    },
    children
  )
  return docx.Packer.toBlob(doc)
}

/** Simple document for the writing tools: a title, paragraphs, and an optional list. */
export async function textToDocx(input: {
  title: string
  body: string
  listTitle?: string
  list?: string[]
}): Promise<Blob> {
  const docx = await import("docx")
  const children: Child[] = [
    new docx.Paragraph({
      spacing: { after: 200 },
      children: [new docx.TextRun({ text: input.title, bold: true, size: 32 })],
    }),
    ...input.body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map(
        (p) =>
          new docx.Paragraph({
            spacing: { after: 160, line: 300 },
            children: p.split("\n").map(
              (line, i) => new docx.TextRun({ text: line, break: i > 0 ? 1 : 0 })
            ),
          })
      ),
  ]
  if (input.list?.length) {
    if (input.listTitle)
      children.push(
        new docx.Paragraph({
          spacing: { before: 240, after: 80 },
          children: [new docx.TextRun({ text: input.listTitle, bold: true, size: 24 })],
        })
      )
    input.list.forEach((item) =>
      children.push(
        new docx.Paragraph({ numbering: { reference: "bullets", level: 0 }, text: item })
      )
    )
  }
  const doc = baseDocument(
    docx,
    "Calibri",
    { title: input.title, creator: "Workflow", description: input.title },
    children
  )
  return docx.Packer.toBlob(doc)
}
