import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Local Directory and Reference Library',
      description: 'Find local records, compare useful details, and open downloadable reference material from one maintained civic archive.',
      openGraphTitle: 'Local Directory and Reference Library',
      openGraphDescription: 'A maintained archive for local records and reference material.',
      keywords: ['local directory', 'reference library', 'local records', 'guides and reports'],
    },
    hero: {
      badge: 'Local Directory / Reference Library',
      title: ['Find local records,', 'then open the material behind them.'],
      description: 'A maintained index for local places, services, guides, reports, forms, and field-ready reference material.',
      primaryCta: { label: 'Browse Local Directory', href: '/listing' },
      secondaryCta: { label: 'Browse Reference Library', href: '/pdf' },
      searchPlaceholder: 'Search local records, guides, reports, or categories',
      focusLabel: 'Focus',
      featureCardBadge: 'featured record',
      featureCardTitle: 'Useful local context belongs beside the record it explains.',
      featureCardDescription: 'The homepage keeps entries, reference material, and updates connected without turning every item into the same card.',
    },
    intro: {
      badge: 'About the platform',
      title: 'A local index with a serious reference shelf attached.',
      paragraphs: [
        'Visitors can compare local records by category, contact route, location, and context before opening the full page.',
        'The Reference Library keeps guides, reports, forms, and field material close to the records they support.',
        'Every surface is built for scanning first, then reading when the visitor needs more detail.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Local Directory records with practical contact and location context.',
        'Reference Library entries with file metadata and direct access.',
        'Search that works across records, topics, categories, and resources.',
        'Submission paths for new records, updates, and reference material.',
      ],
      primaryLink: { label: 'Browse Local Directory', href: '/listing' },
      secondaryLink: { label: 'Open Reference Library', href: '/pdf' },
    },
    cta: {
      badge: 'Add to the archive',
      title: 'Submit a local record or reference material worth keeping.',
      description: 'Share enough detail for visitors to compare, contact, download, or verify what they found.',
      primaryCta: { label: 'Submit', href: '/create' },
      secondaryCta: { label: 'Contact', href: '/contact' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'Browse the newest entries in this section.',
    },
  },
  about: {
    badge: 'About the archive',
    title: 'A platform for local discovery and reference material.',
    description: `${slot4BrandConfig.siteName} brings local records and downloadable reference material into one maintained browsing experience.`,
    paragraphs: [
      'The platform is for people who need practical local information without chasing context across scattered pages.',
      'Records are written to be compared. Reference entries are written to be opened, downloaded, and used.',
    ],
    values: [
      {
        title: 'Useful before beautiful',
        description: 'Each page leads with the details visitors need: category, location, contact routes, file context, and summaries.',
      },
      {
        title: 'Reviewed context',
        description: 'Submissions are shaped into records and reference entries that are easier to scan, compare, and update.',
      },
      {
        title: 'Connected archive',
        description: 'Local records, guides, reports, profiles, and saved resources remain connected instead of scattered into isolated feeds.',
      },
    ],
  },
  contact: {
    eyebrow: `Contact ${slot4BrandConfig.siteName}`,
    title: 'Send a correction, coverage request, or publishing question.',
    description: 'Tell us what should be added, updated, clarified, or removed. We route local record updates and reference submissions through the same careful review path.',
    formTitle: 'Send a message',
  },
  search: {
    metadata: {
      title: 'Search',
      description: 'Search local records, guides, reports, categories, and saved resources.',
    },
    hero: {
      badge: 'Search the archive',
      title: 'Find local records and reference material faster.',
      description: 'Use keywords, categories, and content types to move across every active section of the platform.',
      placeholder: 'Search by name, topic, location, category, or title',
    },
    resultsTitle: 'Latest searchable entries',
  },
  create: {
    metadata: {
      title: 'Submit',
      description: 'Submit a local record or reference material for review.',
    },
    locked: {
      badge: 'Account required',
      title: 'Sign in to submit new material.',
      description: 'Use your account to submit local records, publish reference material, and keep your entries easier to update.',
    },
    hero: {
      badge: 'Submission desk',
      title: 'Add a local record or reference entry.',
      description: 'Choose the right content type, add useful details, and prepare a clean entry with summary, categories, links, and supporting media.',
    },
    formTitle: 'Submission details',
    submitLabel: 'Submit for review',
    successTitle: 'Submission received.',
  },
  auth: {
    login: {
      metadataDescription: 'Sign in to manage submissions and saved finds.',
      badge: 'Member access',
      title: 'Welcome back to the archive desk.',
      description: 'Sign in to submit records, publish reference material, and return to saved finds.',
      formTitle: 'Sign in',
      submitLabel: 'Continue',
      noAccount: 'No account matched these details. Create an account first, then sign in.',
      success: 'Sign in successful. Redirecting...',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create an account to submit records and reference material.',
      badge: 'Create access',
      title: 'Create an account for submissions and saved finds.',
      description: 'An account lets you submit Local Directory records, publish Reference Library material, and save useful entries.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created successfully. Redirecting...',
      loginCta: 'Sign in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'More Local Directory records',
      fallbackTitle: 'Local Directory details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested profiles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit official site',
    },
  },
} as const
