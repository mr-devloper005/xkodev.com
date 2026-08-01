import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Search } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getEditableExcerpt, getEditablePostImage, toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : ''
const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const displayLabel = (key?: string | null) => key === 'listing' ? 'Local Directory' : key === 'pdf' ? 'Reference Library' : SITE_CONFIG.tasks.find((item) => item.key === key)?.label || 'Entry'

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = SITE_CONFIG.tasks.find((item) => item.key === task)?.route
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getEditablePostImage(post)
  const summary = toPlainText(getEditableExcerpt(post, 170))

  return (
    <Link href={href} className="group block border-t border-[var(--editable-border)] py-5 transition hover:opacity-75">
      <article className="grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-start">
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--slot4-media-bg)]">
          <img src={image} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
        </div>
        <div>
          <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{String(index + 1).padStart(2, '0')} / {displayLabel(task)}</p>
          <h2 className="editable-display mt-2 text-[1.7rem] leading-[1.1]">{post.title}</h2>
          {summary ? <p className="mt-3 line-clamp-2 text-sm leading-7 text-[var(--slot4-muted-text)]">{summary}</p> : null}
        </div>
        <ArrowRight className="hidden h-4 w-4 transition group-hover:translate-x-1 sm:block" />
      </article>
    </Link>
  )
}

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const posts = feed?.posts?.length ? feed.posts : useMaster ? [] : SITE_CONFIG.tasks.filter((item) => item.enabled).flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled)

  return (
    <EditableSiteShell>
      <main>
        <section className={`${dc.shell.section} py-12 sm:py-16`}>
          <div className="grid gap-8 border-b border-[var(--editable-border)] pb-10 lg:grid-cols-[.9fr_1.1fr] lg:items-end">
            <div>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{pagesContent.search.hero.badge}</p>
              <h1 className="editable-display mt-4 text-[2.75rem] leading-[.98] sm:text-[5.4rem]">{pagesContent.search.hero.title}</h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-[var(--slot4-muted-text)]">{pagesContent.search.hero.description}</p>
            </div>
            <form action="/search" className="bg-[var(--slot4-surface-bg)] p-5">
              <input type="hidden" name="master" value="1" />
              <label className="flex items-center gap-3 border-b border-[var(--slot4-dark-bg)] pb-3">
                <Search className="h-5 w-5" />
                <input name="q" defaultValue={query} placeholder={pagesContent.search.hero.placeholder} className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-[var(--slot4-muted-text)]" />
                <button className="text-sm font-semibold">Search</button>
              </label>
              <div className="mt-5 flex flex-wrap gap-2">
                <input name="category" defaultValue={category} placeholder="Category" className="border border-[var(--editable-border)] bg-transparent px-3 py-2 text-sm outline-none" />
                <select name="task" defaultValue={task} className="border border-[var(--editable-border)] bg-transparent px-3 py-2 text-sm outline-none">
                  <option value="">All sections</option>
                  {enabledTasks.map((item) => <option key={item.key} value={item.key}>{displayLabel(item.key)}</option>)}
                </select>
              </div>
            </form>
          </div>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{results.length} results</p>
              <h2 className="editable-display mt-2 text-4xl leading-tight">{query ? `Results for "${query}"` : pagesContent.search.resultsTitle}</h2>
            </div>
            <Link href="/listing" className={dc.button.secondary}>Browse Local Directory</Link>
          </div>

          {results.length ? (
            <div className="mt-6">
              {results.map((post, index) => <SearchResultCard key={post.id || post.slug} post={post} index={index} />)}
            </div>
          ) : (
            <div className="mt-8 border border-dashed border-[var(--editable-border)] p-10 text-center">
              <p className="editable-display text-3xl">No matching entries found.</p>
              <p className="mt-3 text-sm leading-7 text-[var(--slot4-muted-text)]">Try a location, category, local name, report topic, or resource title.</p>
            </div>
          )}
        </section>
      </main>
    </EditableSiteShell>
  )
}
