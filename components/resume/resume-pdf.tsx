"use client"

import {
  Document,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer"

import type {
  ContactItem,
  OutlineEntry,
  OutlineSection,
  ResumeOutline,
} from "@/lib/resume-outline"

const INK = "#111827"
const BODY = "#1f2937"
const MUTED = "#4b5563"
const FAINT = "#6b7280"

function createStyles(classic: boolean, accent: string) {
  const regular = classic ? "Times-Roman" : "Helvetica"
  const bold = classic ? "Times-Bold" : "Helvetica-Bold"
  const italic = classic ? "Times-Italic" : "Helvetica-Oblique"
  return StyleSheet.create({
    page: {
      paddingTop: 42,
      paddingBottom: 48,
      paddingHorizontal: 46,
      fontSize: classic ? 10.5 : 10,
      lineHeight: 1.42,
      color: BODY,
      fontFamily: regular,
    },
    header: {
      marginBottom: 16,
      alignItems: classic ? "flex-start" : "center",
      ...(classic
        ? { borderBottomWidth: 1.2, borderBottomColor: INK, paddingBottom: 10 }
        : {}),
    },
    // react-pdf resolves the page lineHeight to points, so large text needs its own.
    name: { fontSize: classic ? 25 : 23, lineHeight: 1.15, fontFamily: bold, color: INK },
    title: { marginTop: 3, fontSize: 12, lineHeight: 1.3, color: accent, fontFamily: classic ? italic : regular },
    contactRow: {
      marginTop: 6,
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: classic ? "flex-start" : "center",
    },
    contact: { fontSize: 8.8, color: MUTED, textDecoration: "none" },
    sep: { fontSize: 8.8, color: "#9ca3af", marginHorizontal: 5 },
    section: { marginBottom: 12 },
    sectionTitle: {
      fontSize: classic ? 11 : 9.5,
      lineHeight: 1.3,
      fontFamily: bold,
      color: accent,
      textTransform: "uppercase",
      letterSpacing: classic ? 0.6 : 1.2,
      marginBottom: 6,
      paddingBottom: 3,
      borderBottomWidth: classic ? 0.6 : 1.4,
      borderBottomColor: classic ? "#cbd5e1" : accent,
    },
    entry: { marginBottom: 8 },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    entryTitle: { fontSize: classic ? 11 : 10.5, lineHeight: 1.35, fontFamily: bold, color: INK },
    entrySub: { fontSize: 9.2, color: MUTED, marginTop: 1, fontFamily: classic ? italic : regular },
    dates: { fontSize: 8.8, color: FAINT, paddingLeft: 10, paddingTop: 1 },
    link: { color: accent, textDecoration: "none" },
    paragraph: { color: BODY, marginTop: 2 },
    bulletRow: { flexDirection: "row", marginTop: 2 },
    bulletDot: { width: 11, color: accent },
    bulletText: { flex: 1, color: BODY },
    group: { marginBottom: 2.5 },
    groupLabel: { fontFamily: bold, color: INK },
    footer: {
      position: "absolute",
      bottom: 22,
      right: 46,
      fontSize: 7.5,
      color: "#9ca3af",
    },
  })
}

type Styles = ReturnType<typeof createStyles>

function ContactRow({ items, styles }: { items: ContactItem[]; styles: Styles }) {
  return (
    <View style={styles.contactRow}>
      {items.map((item, i) => (
        <View key={item.text} style={{ flexDirection: "row" }}>
          {i > 0 ? <Text style={styles.sep}>|</Text> : null}
          {item.href ? (
            <Link src={item.href} style={styles.contact}>
              {item.text}
            </Link>
          ) : (
            <Text style={styles.contact}>{item.text}</Text>
          )}
        </View>
      ))}
    </View>
  )
}

function Entry({ entry, styles }: { entry: OutlineEntry; styles: Styles }) {
  return (
    <View style={styles.entry}>
      {/* Keep the heading lines together; long bullet lists may still break. */}
      <View wrap={false} minPresenceAhead={28}>
        <View style={styles.row}>
          <Text style={[styles.entryTitle, { flex: 1 }]}>{entry.title}</Text>
          {entry.dates ? <Text style={styles.dates}>{entry.dates}</Text> : null}
        </View>
        {entry.subtitle || entry.link ? (
          <Text style={styles.entrySub}>
            {entry.subtitle}
            {entry.subtitle && entry.link ? "  |  " : ""}
            {entry.link ? (
              <Link src={entry.link.href ?? entry.link.text} style={styles.link}>
                {entry.link.text}
              </Link>
            ) : null}
          </Text>
        ) : null}
      </View>
      {entry.text ? <Text style={styles.paragraph}>{entry.text}</Text> : null}
      {entry.bullets.map((bullet, i) => (
        <View key={i} style={styles.bulletRow} wrap={false}>
          <Text style={styles.bulletDot}>{"•"}</Text>
          <Text style={styles.bulletText}>{bullet}</Text>
        </View>
      ))}
    </View>
  )
}

function Section({ section, styles }: { section: OutlineSection; styles: Styles }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} minPresenceAhead={40}>
        {section.title}
      </Text>
      {section.paragraph ? <Text>{section.paragraph}</Text> : null}
      {section.entries.map((entry, i) => (
        <Entry key={i} entry={entry} styles={styles} />
      ))}
      {section.groups.map((group, i) => (
        <Text key={i} style={styles.group}>
          {group.label ? <Text style={styles.groupLabel}>{`${group.label}: `}</Text> : null}
          {group.values}
        </Text>
      ))}
    </View>
  )
}

export function ResumePdf({ outline }: { outline: ResumeOutline }) {
  const styles = createStyles(outline.template === "classic", outline.accent)
  const name = outline.name || "Resume"

  return (
    <Document
      title={`${name} - Resume`}
      author={outline.name || undefined}
      subject={outline.jobTitle || "Resume"}
      keywords={[outline.jobTitle, "resume", "CV"].filter(Boolean).join(", ")}
      creator="Workflow CV Builder"
      producer="Workflow"
      language="en"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{name}</Text>
          {outline.jobTitle ? <Text style={styles.title}>{outline.jobTitle}</Text> : null}
          {outline.contacts.length ? (
            <ContactRow items={outline.contacts} styles={styles} />
          ) : null}
        </View>
        {outline.sections.map((section) => (
          <Section key={section.key} section={section} styles={styles} />
        ))}
        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `${name}  |  ${pageNumber} / ${totalPages}` : ""
          }
        />
      </Page>
    </Document>
  )
}
