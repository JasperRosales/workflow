"use client"

import * as React from "react"

import { ResultActions } from "@/components/tools/result-actions"
import {
  inputClass,
  ResultCard,
  selectClass,
  submitClass,
  TextInput,
  ToolResult,
  useTool,
} from "@/components/tool-shell"

interface EssayResult {
  title: string
  essay: string
  wordCount: number
  outline: string[]
}

export function EssayTool() {
  const [topic, setTopic] = React.useState("")
  const [style, setStyle] = React.useState("formal")
  const [length, setLength] = React.useState("medium (~500 words)")
  const { data, error, loading, run } = useTool<EssayResult>("/api/essay")
  return (
    <>
      <input
        className={inputClass}
        placeholder="What should the essay be about?"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-3">
          <select aria-label="Style" className={selectClass} value={style} onChange={(e) => setStyle(e.target.value)}>
            <option value="formal">Formal</option>
            <option value="persuasive">Persuasive</option>
            <option value="narrative">Narrative</option>
            <option value="expository">Expository</option>
          </select>
          <select aria-label="Length" className={selectClass} value={length} onChange={(e) => setLength(e.target.value)}>
            <option value="short (~250 words)">~250 words</option>
            <option value="medium (~500 words)">~500 words</option>
            <option value="long (~900 words)">~900 words</option>
          </select>
        </div>
        <button className={submitClass} disabled={loading || !topic.trim()} onClick={() => run({ topic, style, length })}>
          Write essay
        </button>
      </div>
      <ToolResult loading={loading} error={error}>
        {data && (
          <ResultCard
            title={data.title || "Essay"}
            actions={
              <ResultActions
                title={data.title || "Essay"}
                body={data.essay}
                list={data.outline}
                listTitle="Outline"
              />
            }
          >
            <div className="max-w-prose space-y-4 text-[15px] leading-relaxed">
              {data.essay.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">About {data.wordCount} words</p>
          </ResultCard>
        )}
      </ToolResult>
    </>
  )
}

interface SummaryResult {
  summary: string
  keyPoints: string[]
  readingTimeSeconds: number
}

export function SummarizerTool() {
  const [text, setText] = React.useState("")
  const [format, setFormat] = React.useState("concise paragraph")
  const { data, error, loading, run } = useTool<SummaryResult>("/api/summarize")
  return (
    <>
      <TextInput value={text} onChange={setText} placeholder="Paste the article or notes to summarize..." />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <select aria-label="Format" className={selectClass} value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="concise paragraph">Paragraph</option>
          <option value="bullet points">Bullet points</option>
          <option value="one sentence">One sentence</option>
        </select>
        <button className={submitClass} disabled={loading || !text.trim()} onClick={() => run({ text, format })}>
          Summarize
        </button>
      </div>
      <ToolResult loading={loading} error={error}>
        {data && (
          <ResultCard
            title="Summary"
            actions={
              <ResultActions title="Summary" body={data.summary} list={data.keyPoints} listTitle="Key points" />
            }
          >
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{data.summary}</p>
            {data.keyPoints?.length ? (
              <>
                <p className="mt-4 text-sm font-semibold">Key points</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                  {data.keyPoints.map((k, i) => <li key={i}>{k}</li>)}
                </ul>
              </>
            ) : null}
          </ResultCard>
        )}
      </ToolResult>
    </>
  )
}
