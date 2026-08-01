import Link from 'next/link'
import { ArrowRight, Clock3, FileText } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export function dedupeUrls(urls: Array<string | null | undefined>): string[] {
  return Array.from(
    new Set(
      urls
        .map((url) => (typeof url === 'string' ? url.trim() : ''))
        .filter((url) => url.length > 0),
    ),
  )
}

export function getEditablePostImage(post?: SitePost | null) {
  const media = Array.isArray(post?.media) ? post?.media : []
  const mediaUrl = media.find((item) => typeof item?.url === 'string' && item.url)?.url
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const images = Array.isArray(content.images) ? content.images : []
  const contentImage = images.find((url): url is string => typeof url === 'string' && Boolean(url))
  const logo = typeof content.logo === 'string' ? content.logo : ''
  return mediaUrl || contentImage || logo || '/placeholder.svg?height=900&width=1400'
}

export function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

export function getEditableCategory(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Featured'
}

export function postHref(task: TaskKey, post: SitePost, route = `/${task}`) {
  return `${route}/${post.slug}`
}

export function EditorialFeatureCard({ post, href, label = 'featured story' }: { post: SitePost; href: string; label?: string }) {
  return (
    <Link href={href} className="group block min-w-0 bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]">
      <article className="relative min-h-[560px] overflow-hidden px-6 py-12 text-center sm:min-h-[640px] sm:px-10">
        <img src={getEditablePostImage(post)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-300 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(38,44,41,.18),rgba(38,44,41,.86))]" />
        <div className="relative z-10 mx-auto flex h-full min-h-[470px] max-w-[864px] flex-col items-center justify-center sm:min-h-[552px]">
          <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-white/70">{label}</p>
          <h3 className="editable-display mt-5 text-balance text-[2.4rem] font-normal leading-[.98] sm:text-[4rem] lg:text-[5.2rem]">{post.title}</h3>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">{getEditableExcerpt(post, 180)}</p>
          <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/70 px-8 py-2.5 text-sm font-semibold transition duration-200 group-hover:bg-white group-hover:text-[var(--slot4-dark-bg)]">
            Read now <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </article>
    </Link>
  )
}

export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group block ${dc.layout.minRailCard} snap-start`}>
      <article>
        <div className="relative aspect-[5.6/4.7] overflow-hidden bg-[var(--slot4-media-bg)]">
          <img src={getEditablePostImage(post)} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
          <span className="absolute left-3 top-3 bg-[var(--slot4-surface-bg)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-page-text)]">
            No. {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <div className="pt-4">
          <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{getEditableCategory(post)}</p>
          <h3 className="mt-2 line-clamp-3 text-xl font-semibold leading-tight">{post.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--slot4-muted-text)]">{getEditableExcerpt(post, 110)}</p>
        </div>
      </article>
    </Link>
  )
}

export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group block border-t border-[var(--editable-border)] py-5 transition duration-200 hover:opacity-70">
      <article className="grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-4">
        <span className="editable-display text-3xl leading-none text-[var(--slot4-soft-muted-text)]">{String(index + 1).padStart(2, '0')}</span>
        <div className="min-w-0">
          <p className="editable-label flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">
            <Clock3 className="h-3.5 w-3.5" /> {getEditableCategory(post)}
          </p>
          <h3 className="mt-2 line-clamp-2 text-lg font-semibold leading-tight">{post.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--slot4-muted-text)]">{getEditableExcerpt(post, 105)}</p>
        </div>
        <ArrowRight className="mt-1 h-4 w-4 transition duration-200 group-hover:translate-x-1" />
      </article>
    </Link>
  )
}

export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className="group block border-t border-[var(--editable-border)] py-5 transition duration-200 hover:opacity-80">
      <article className="grid gap-5 sm:grid-cols-[220px_minmax(0,1fr)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--slot4-media-bg)]">
          <img src={getEditablePostImage(post)} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
        </div>
        <div className="min-w-0">
          <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">
            {String(index + 1).padStart(2, '0')} / {getEditableCategory(post)}
          </p>
          <h2 className="editable-display mt-2 line-clamp-3 text-[1.55rem] font-normal leading-[1.12] sm:text-[2rem]">{post.title}</h2>
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--slot4-muted-text)]">{getEditableExcerpt(post, 170)}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
            Open story <ArrowRight className="h-4 w-4 transition duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    </Link>
  )
}

export function ReferenceGlyph({ className = '' }: { className?: string }) {
  return (
    <span className={`editable-display flex items-center justify-center bg-[var(--slot4-panel-bg)] text-[var(--slot4-page-text)] ${className}`}>
      <FileText className="h-8 w-8" />
    </span>
  )
}
