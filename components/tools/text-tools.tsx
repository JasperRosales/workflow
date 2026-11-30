"use client"

import * as React from "react"

import { ResultActions } from "@/components/tools/result-actions"
import {
  ResultCard,
  selectClass,
  submitClass,
  TextInput,
  ToolResult,
  useTool,
} from "@/components/tool-shell"

interface DetectResult {
  aiProbability: number
  verdict: string
  summary: string
  signals: string[]
}

export function DetectorTool() {
  const [text, setText] = React.useState("")
  const { data, error, loading, run } = useTool<DetectResult>("/api/detect")
  const pct = Math.max(0, Math.min(100, Math.round(data?.aiProbability ?? 0)))
  return (
    <>
      <TextInput value={text} onChange={setText} placeholder="Paste the text you want to check..." />
      <button className={`${submitClass} mt-4`} disabled={loading || !text.trim()} onClick={() => run({ text })}>
        Check for AI writing
      </button>
      <ToolResult loading={loading} error={error}>
        {data && (
          <ResultCard title="Result">
            <p className="font-heading text-4xl font-extrabold tabular-nums">
              {pct}%
              <span className="ml-2 font-sans text-base font-normal text-muted-foreground">
                chance it was written by AI
              </span>
            </p>
            <div className="mt-3 h-3 border-2 border-foreground bg-muted" aria-hidden>
              <div
                className={pct >= 60 ? "h-full bg-red-500" : pct >= 30 ? "h-full bg-amber-400" : "h-full bg-success"}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-3 font-semibold first-letter:uppercase">{data.verdict}</p>
            <p className="mt-1 text-sm text-muted-foreground">{data.summary}</p>
            {data.signals?.length ? (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {data.signals.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            ) : null}
          </ResultCard>
        )}
      </ToolResult>
    </>
  )
}

interface ParaphraseResult {
  paraphrased: string
  changes: string[]
}

export function ParaphraserTool() {
  const [text, setText] = React.useState("")
  const [tone, setTone] = React.useState("neutral")
  const { data, error, loading, run } = useTool<ParaphraseResult>("/api/paraphrase")
  return (
    <>
      <TextInput value={text} onChange={setText} placeholder="Paste the text to reword..." />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm font-semibold">
          Tone
          <select className={selectClass} value={tone} onChange={(e) => setTone(e.target.value)}>
            <option value="neutral">Neutral</option>
            <option value="formal">Formal</option>
            <option value="casual">Casual</option>
            <option value="academic">Academic</option>
            <option value="concise">Concise</option>
          </select>
        </label>
        <button className={submitClass} disabled={loading || !text.trim()} onClick={() => run({ text, tone })}>
          Paraphrase
        </button>
      </div>
      <ToolResult loading={loading} error={error}>
        {data && (
          <ResultCard
            title="Paraphrased text"
            actions={<ResultActions title="Paraphrased text" body={data.paraphrased} />}
          >
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{data.paraphrased}</p>
            {data.changes?.length ? (
              <>
                <p className="mt-4 text-sm font-semibold">What changed</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {data.changes.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </>
            ) : null}
          </ResultCard>
        )}
      </ToolResult>
    </>
  )
}

interface GrammarResult {
  corrected: string
  issues: { original: string; correction: string; explanation: string }[]
  score: number
}

export function GrammarTool() {
  const [text, setText] = React.useState("")
  const { data, error, loading, run } = useTool<GrammarResult>("/api/grammar")
  return (
    <>
      <TextInput value={text} onChange={setText} placeholder="Paste the text to proofread..." />
      <button className={`${submitClass} mt-4`} disabled={loading || !text.trim()} onClick={() => run({ text })}>
        Check grammar
      </button>
      <ToolResult loading={loading} error={error}>
        {data && (
          <ResultCard
            title={`Corrected text, ${data.score}/100`}
            actions={<ResultActions title="Corrected text" body={data.corrected} />}
          >
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{data.corrected}</p>
            {data.issues?.length > 0 ? (
              <>
                <p className="mt-4 text-sm font-semibold">
                  {data.issues.length} {data.issues.length === 1 ? "fix" : "fixes"}
                </p>
                <ul className="mt-2 space-y-2 text-sm">
                  {data.issues.map((issue, i) => (
                    <li key={i} className="border-l-4 border-highlight bg-muted/60 px-3 py-2">
                      <span className="text-red-700 line-through">{issue.original}</span>{" "}
                      <span aria-hidden>→</span> <span className="font-semibold">{issue.correction}</span>
                      <p className="text-xs text-muted-foreground">{issue.explanation}</p>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">No mistakes found.</p>
            )}
          </ResultCard>
        )}
      </ToolResult>
    </>
  )
}
