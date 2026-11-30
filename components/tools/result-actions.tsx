"use client"

import * as React from "react"
import { Check, Copy, FileDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { copyText, downloadBlob, downloadText, toFileStem } from "@/lib/download"

/** Copy, .docx and .txt buttons for a writing-tool result. */
export function ResultActions({
  title,
  body,
  list,
  listTitle,
}: {
  title: string
  body: string
  list?: string[]
  listTitle?: string
}) {
  const [copied, setCopied] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const stem = toFileStem(title, "workflow")

  const plain = [
    title,
    "",
    body.trim(),
    ...(list?.length ? ["", listTitle ?? "", ...list.map((l) => `- ${l}`)] : []),
  ].join("\n")

  return (
    <div className="flex gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={async () => {
          if (await copyText(body)) {
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1800)
          }
        }}
      >
        {copied ? <Check /> : <Copy />}
        {copied ? "Copied" : "Copy"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try {
            const { textToDocx } = await import("@/lib/export-docx")
            downloadBlob(await textToDocx({ title, body, list, listTitle }), `${stem}.docx`)
          } finally {
            setBusy(false)
          }
        }}
      >
        <FileDown />
        Word
      </Button>
      <Button variant="ghost" size="sm" onClick={() => downloadText(plain, `${stem}.txt`)}>
        <FileDown />
        Text
      </Button>
    </div>
  )
}
