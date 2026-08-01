import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Reading desk',
    headline: 'Field notes, explainers, and civic stories with room to breathe.',
    description: 'Browse long-form pieces connected to the same local records and reference material visitors use across the platform.',
    filterLabel: 'Choose topic',
    secondaryNote: 'Editorial pages need slower pacing, clear hierarchy, and useful onward paths.',
    chips: ['Editorial pacing', 'Topic filters', 'Reading-friendly'],
  },
  classified: {
    eyebrow: 'Notice board',
    headline: 'Offers, requests, and timely posts arranged for quick decisions.',
    description: 'Scan practical posts with enough context to understand the ask before opening the full record.',
    filterLabel: 'Filter notice category',
    secondaryNote: 'Prioritize urgency, short summaries, and direct action paths.',
    chips: ['Fast scan', 'Offers', 'Action cues'],
  },
  sbm: {
    eyebrow: 'Saved resources',
    headline: 'Useful links and outside resources gathered into calm collections.',
    description: 'Bookmark pages behave like a shelf: title, source context, and a clear reason to open the resource.',
    filterLabel: 'Filter collection',
    secondaryNote: 'Curated resources need grouping and quiet metadata.',
    chips: ['Collections', 'Resources', 'Return visits'],
  },
  profile: {
    eyebrow: 'Profiles',
    headline: 'People and organizations with identity, context, and trust signals.',
    description: 'Profile pages make contributors and local organizations easier to understand before visitors make contact.',
    filterLabel: 'Filter profile category',
    secondaryNote: 'Make identity and credibility visible before the grid begins.',
    chips: ['Identity first', 'Trust cues', 'Contributor cards'],
  },
  pdf: {
    eyebrow: 'Reference Library',
    headline: 'Guides and reports presented as a useful reference archive.',
    description: 'The Reference Library is built for downloadable material: formats, file context, summaries, and direct access.',
    filterLabel: 'Filter reference type',
    secondaryNote: 'Reference surfaces need archive cues, file context, and clear browsing.',
    chips: ['Guides', 'Reports', 'Archive-ready'],
  },
  listing: {
    eyebrow: 'Local Directory',
    headline: 'Local records built for discovery, comparison, and contact.',
    description: 'The Local Directory helps visitors compare places and services through location, contact, category, and verification cues.',
    filterLabel: 'Filter local category',
    secondaryNote: 'Prioritize comparison, location, and direct action paths.',
    chips: ['Directory', 'Compare', 'Local discovery'],
  },
  image: {
    eyebrow: 'Visual gallery',
    headline: 'Image posts with a gallery-first browsing experience.',
    description: 'Image pages lead with visual impact while still keeping categories and related records close by.',
    filterLabel: 'Filter visual category',
    secondaryNote: 'Let images carry the page before long text does.',
    chips: ['Gallery', 'Visual-first', 'Portfolio mood'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
