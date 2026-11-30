"use client"

import {
  Briefcase,
  CircleCheck,
  ListChecks,
  MessageSquare,
  PenLine,
  Quote,
  UserRound,
} from "lucide-react"

import { EmptyState, SectionCard } from "@/components/results/section-card"
import { Badge } from "@/components/ui/badge"
import { scoreLabel } from "@/lib/report"
import type { ResumeAnalysis } from "@/lib/types"

/** Writing advice: summary feedback, actions, rewrites, cover letter, interview. */
export function ResultsAdvice({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <>
      <SectionCard
        icon={Quote}
        title="Resume Summary Analysis"
        description="Assessment of your professional summary or objective."
      >
        <div className="flex items-center gap-2">
          <Badge variant="outline">
            {scoreLabel(analysis.summaryAnalysis.score)}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {analysis.summaryAnalysis.score}/100
          </span>
        </div>
        {analysis.summaryAnalysis.feedback.length === 0 && (
          <EmptyState text="No feedback available." />
        )}
        {analysis.summaryAnalysis.feedback.map((f, i) => (
          <div key={i} className="flex items-start gap-2 text-sm">
            <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" />
            <span>{f}</span>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        icon={ListChecks}
        title="Recommended Actions"
        description="Prioritized improvements ranked by impact."
      >
        {analysis.recommendations.length === 0 && (
          <EmptyState text="No recommendations available." />
        )}
        <ol className="flex flex-col gap-2">
          {analysis.recommendations.map((recommendation, i) => (
            <li key={i} className="flex items-start gap-3 text-sm">
              <span className="flex size-5 shrink-0 items-center justify-center border-2 border-foreground bg-primary/10 text-xs font-bold text-primary">
                {i + 1}
              </span>
              <span className="text-pretty">{recommendation}</span>
            </li>
          ))}
        </ol>
      </SectionCard>

      {analysis.rewriteSuggestions.length > 0 && (
        <SectionCard
          icon={PenLine}
          title="Resume Rewrite Suggestions"
          description="Before and after improvements for your strongest selling points."
        >
          {analysis.rewriteSuggestions.map((rewrite, i) => (
            <div
              key={i}
              className="flex flex-col gap-2 border-2 border-foreground/10 bg-muted/50 p-3"
            >
              <p className="text-xs font-semibold text-muted-foreground">
                {rewrite.section}
              </p>
              {rewrite.original && (
                <p className="border-2 border-destructive/30 bg-card p-2 text-sm text-red-700 dark:text-red-400">
                  {rewrite.original}
                </p>
              )}
              {rewrite.suggested && (
                <p className="border-2 border-emerald-500/30 bg-card p-2 text-sm text-emerald-700 dark:text-emerald-400">
                  {rewrite.suggested}
                </p>
              )}
              {rewrite.rationale && (
                <p className="text-xs text-muted-foreground">
                  {rewrite.rationale}
                </p>
              )}
            </div>
          ))}
        </SectionCard>
      )}

      {analysis.coverLetterSuggestions.length > 0 && (
        <SectionCard
          icon={MessageSquare}
          title="Cover Letter Suggestions"
          description="Talking points you can carry into your cover letter."
        >
          {analysis.coverLetterSuggestions.map((suggestion, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" />
              <span className="text-pretty">{suggestion}</span>
            </div>
          ))}
        </SectionCard>
      )}

      {analysis.interviewTips.length > 0 && (
        <SectionCard
          icon={UserRound}
          title="Interview Preparation Tips"
          description="Likely questions based on your resume, and how to answer them."
        >
          {analysis.interviewTips.map((tip, i) => (
            <div
              key={i}
              className="flex flex-col gap-1 border-2 border-foreground/10 bg-muted/50 p-3"
            >
              <p className="flex items-start gap-2 text-sm font-bold">
                <Briefcase className="mt-0.5 size-4 shrink-0 text-primary" />
                {tip.question}
              </p>
              {tip.why && (
                <p className="text-xs text-muted-foreground">Why: {tip.why}</p>
              )}
              {tip.advice && (
                <p className="text-xs text-muted-foreground">
                  Advice: {tip.advice}
                </p>
              )}
            </div>
          ))}
        </SectionCard>
      )}
    </>
  )
}
