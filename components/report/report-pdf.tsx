"use client"

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer"

import { scoreLabel } from "@/lib/report"
import type { AnalysisResult } from "@/lib/types"

const INK = "#263238"
const MUTED = "#5b6770"
const LINE = "#d5dbe0"
const GOOD = "#1b8a4b"
const MID = "#b7791f"
const BAD = "#c53030"
const HIGHLIGHT = "#ffe247"

const tone = (score: number) => (score >= 80 ? GOOD : score >= 60 ? MID : BAD)

const s = StyleSheet.create({
  page: { padding: 40, paddingBottom: 52, fontSize: 9.5, lineHeight: 1.45, color: INK, fontFamily: "Helvetica" },
  bold: { fontFamily: "Helvetica-Bold" },
  muted: { color: MUTED },
  hero: { flexDirection: "row", borderWidth: 2, borderColor: INK, marginBottom: 18 },
  scoreBox: { width: 130, padding: 14, alignItems: "center", justifyContent: "center", backgroundColor: HIGHLIGHT, borderRightWidth: 2, borderRightColor: INK },
  score: { fontSize: 40, fontFamily: "Helvetica-Bold", lineHeight: 1.05 },
  heroBody: { flex: 1, padding: 14 },
  h1: { fontSize: 16, lineHeight: 1.3, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  h2: { fontSize: 12, lineHeight: 1.3, fontFamily: "Helvetica-Bold", marginBottom: 6, paddingBottom: 3, borderBottomWidth: 1.5, borderBottomColor: INK },
  section: { marginBottom: 14 },
  barRow: { marginBottom: 6 },
  barTrack: { height: 6, backgroundColor: "#eef1f3", marginTop: 2 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  chip: { fontSize: 8.5, paddingTop: 3, paddingBottom: 1.5, paddingHorizontal: 5, borderWidth: 1 },
  item: { flexDirection: "row", marginBottom: 3 },
  marker: { width: 14 },
  box: { borderWidth: 1, borderColor: LINE, padding: 8, marginBottom: 6 },
  label: { fontSize: 8, fontFamily: "Helvetica-Bold", color: MUTED, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 2 },
  footer: { position: "absolute", bottom: 22, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: MUTED },
})

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      <Text style={s.h2} minPresenceAhead={36}>
        {title}
      </Text>
      {children}
    </View>
  )
}

function Item({ marker, children, color }: { marker: string; children: React.ReactNode; color?: string }) {
  return (
    <View style={s.item} wrap={false}>
      <Text style={[s.marker, s.bold, color ? { color } : {}]}>{marker}</Text>
      <Text style={{ flex: 1 }}>{children}</Text>
    </View>
  )
}

export function ReportPdf({ result }: { result: AnalysisResult }) {
  const { analysis: a } = result
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })

  return (
    <Document title={`Resume analysis - ${result.fileName}`} creator="Workflow Resume Analyzer" producer="Workflow">
      <Page size="A4" style={s.page}>
        <View style={s.hero}>
          <View style={s.scoreBox}>
            <Text style={s.score}>{a.atsScore}</Text>
            <Text style={[s.bold, { fontSize: 9, marginTop: 4 }]}>ATS score / 100</Text>
            <Text style={{ fontSize: 9 }}>{scoreLabel(a.atsScore)}</Text>
          </View>
          <View style={s.heroBody}>
            <Text style={s.h1}>Resume analysis report</Text>
            <Text style={[s.muted, { marginBottom: 6 }]}>
              {result.fileName}  |  {result.wordCount} words  |  {date}
            </Text>
            <Text>{a.overallSummary}</Text>
          </View>
        </View>

        <Section title="Score breakdown">
          {a.scoreBreakdown.map((c) => (
            <View key={c.id} style={s.barRow} wrap={false}>
              <View style={s.rowBetween}>
                <Text style={s.bold}>{c.label}</Text>
                <Text style={s.muted}>
                  {c.score}/100  ({Math.round(c.weight * 100)}% weight)
                </Text>
              </View>
              <View style={s.barTrack}>
                <View style={{ height: 6, width: `${Math.max(0, Math.min(100, c.score))}%`, backgroundColor: tone(c.score) }} />
              </View>
              {c.summary ? <Text style={[s.muted, { fontSize: 8.5, marginTop: 2 }]}>{c.summary}</Text> : null}
            </View>
          ))}
        </Section>

        {a.jobMatch ? (
          <Section title={`Job description match: ${a.jobMatch.matchPercent}%`}>
            <Text style={{ marginBottom: 4 }}>{a.jobMatch.note}</Text>
            {a.jobMatch.strengths.map((t, i) => <Item key={`s${i}`} marker="+" color={GOOD}>{t}</Item>)}
            {a.jobMatch.gaps.map((t, i) => <Item key={`g${i}`} marker="-" color={BAD}>{t}</Item>)}
          </Section>
        ) : null}

        <Section title="Recommended actions">
          {a.recommendations.map((r, i) => <Item key={i} marker={`${i + 1}.`}>{r}</Item>)}
        </Section>

        <Section title="Keywords">
          {a.keywordAnalysis.matched.length ? (
            <View style={{ marginBottom: 6 }}>
              <Text style={s.label}>Found ({a.keywordAnalysis.matched.length})</Text>
              <View style={s.chips}>
                {a.keywordAnalysis.matched.map((k) => (
                  <Text key={k.keyword} style={[s.chip, { borderColor: GOOD, color: GOOD }]}>
                    {k.keyword}{k.count > 1 ? ` x${k.count}` : ""}
                  </Text>
                ))}
              </View>
            </View>
          ) : null}
          {a.keywordAnalysis.missing.length ? (
            <View>
              <Text style={s.label}>Missing ({a.keywordAnalysis.missing.length})</Text>
              <View style={s.chips}>
                {a.keywordAnalysis.missing.map((k) => (
                  <Text key={k.keyword} style={[s.chip, { borderColor: BAD, color: BAD }]}>{k.keyword}</Text>
                ))}
              </View>
            </View>
          ) : null}
        </Section>

        {a.skillGaps.length || a.missingSkills.length ? (
          <Section title="Skill gaps">
            {a.missingSkills.length ? (
              <Text style={{ marginBottom: 6 }}>
                <Text style={s.bold}>Not mentioned: </Text>
                {a.missingSkills.join(", ")}
              </Text>
            ) : null}
            {a.skillGaps.map((g) => (
              <View key={g.skill} style={s.box} wrap={false}>
                <Text style={s.bold}>
                  {g.skill}  <Text style={[s.muted, { fontFamily: "Helvetica" }]}>({g.priority} priority)</Text>
                </Text>
                <Text>{g.howToAcquire}</Text>
              </View>
            ))}
          </Section>
        ) : null}

        {a.formattingIssues.length ? (
          <Section title="Formatting">
            {a.formattingIssues.map((f, i) => (
              <Item key={i} marker="!" color={f.severity === "critical" ? BAD : f.severity === "warning" ? MID : MUTED}>
                <Text style={s.bold}>{f.issue}. </Text>
                {f.suggestion}
              </Item>
            ))}
          </Section>
        ) : null}

        {a.grammarIssues.length ? (
          <Section title="Grammar and spelling">
            {a.grammarIssues.map((g, i) => (
              <View key={i} style={s.box} wrap={false}>
                <Text>
                  <Text style={{ color: BAD, textDecoration: "line-through" }}>{g.original}</Text>
                  {"  >  "}
                  <Text style={[s.bold, { color: GOOD }]}>{g.correction}</Text>
                </Text>
                {g.suggestion ? <Text style={s.muted}>{g.suggestion}</Text> : null}
              </View>
            ))}
          </Section>
        ) : null}

        <Section title={`Summary section: ${a.summaryAnalysis.score}/100`}>
          {a.summaryAnalysis.feedback.map((f, i) => <Item key={i} marker="-">{f}</Item>)}
        </Section>

        {a.rewriteSuggestions.length ? (
          <Section title="Suggested rewrites">
            {a.rewriteSuggestions.map((r, i) => (
              <View key={i} style={s.box} wrap={false}>
                <Text style={s.label}>{r.section}</Text>
                {r.original ? <Text style={[s.muted, { marginBottom: 3 }]}>Before: {r.original}</Text> : null}
                {r.suggested ? <Text style={{ marginBottom: 3 }}><Text style={s.bold}>After: </Text>{r.suggested}</Text> : null}
                {r.rationale ? <Text style={[s.muted, { fontSize: 8.5 }]}>{r.rationale}</Text> : null}
              </View>
            ))}
          </Section>
        ) : null}

        {a.coverLetterSuggestions.length ? (
          <Section title="Cover letter ideas">
            {a.coverLetterSuggestions.map((c, i) => <Item key={i} marker="-">{c}</Item>)}
          </Section>
        ) : null}

        {a.interviewTips.length ? (
          <Section title="Interview preparation">
            {a.interviewTips.map((t, i) => (
              <View key={i} style={s.box} wrap={false}>
                <Text style={s.bold}>{t.question}</Text>
                {t.why ? <Text style={s.muted}>Why they ask: {t.why}</Text> : null}
                {t.advice ? <Text>How to answer: {t.advice}</Text> : null}
              </View>
            ))}
          </Section>
        ) : null}

        <View style={s.footer} fixed>
          <Text>Workflow Resume Analyzer</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
