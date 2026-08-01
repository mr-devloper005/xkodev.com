import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const DISPLAY = "'Fraunces', Georgia, serif"
const BODY = "'Satoshi Variable Alternative', 'Inter', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

const base = {
  dark: false,
  fontDisplay: DISPLAY,
  fontBody: BODY,
  bg: '#ecede7',
  surface: '#f6f6f6',
  raised: '#dcded3',
  text: '#2d2d2d',
  muted: '#464646',
  line: 'rgba(38,44,41,0.16)',
  accent: '#262c29',
  accentSoft: '#ecf86e',
  onAccent: '#f5f6f5',
  glow: 'rgba(236,248,110,0.34)',
  radius: '0px',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: { ...base, kicker: 'Reading desk', note: 'Long-form dispatches arranged with quiet editorial pacing.' },
  listing: { ...base, kicker: 'Local Directory', note: 'Reviewed local records with location, contact, and trust cues up front.' },
  classified: { ...base, kicker: 'Notice board', note: 'Time-sensitive offers and practical posts built for quick scanning.' },
  image: { ...base, kicker: 'Image file', note: 'Visual posts presented with gallery-first breathing room.' },
  sbm: { ...base, kicker: 'Saved resources', note: 'Curated links and references grouped for return visits.' },
  pdf: { ...base, kicker: 'Reference Library', note: 'Downloadable guides and reports handled as a serious archive.' },
  profile: { ...base, kicker: 'Profiles', note: 'People and organizations with identity and credibility in view.' },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accentSoft,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
