import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, Bookmark, Building2, CheckCircle2, FileText, MapPin, Search, UploadCloud } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { ArticleListCard, CompactIndexCard, EditorialFeatureCard, getEditableCategory, getEditableExcerpt, getEditablePostImage, postHref, RailPostCard } from '@/editable/cards/PostCards'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

function taskRoute(task: TaskKey, fallback = '/') {
  return SITE_CONFIG.taskViews[task] || SITE_CONFIG.tasks.find((item) => item.key === task)?.route || fallback
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

function poolFrom(posts: SitePost[], timeSections: HomeTimeSection[]) {
  return dedupePosts([...posts, ...timeSections.flatMap((section) => section.posts)])
}

function contentOf(post?: SitePost | null) {
  return post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
}

function postsFor(posts: SitePost[], preferred: TaskKey, fallback: TaskKey) {
  const filtered = posts.filter((post) => String(contentOf(post).type || '').toLowerCase() === preferred || String(contentOf(post).task || '').toLowerCase() === preferred)
  const fallbackPosts = posts.filter((post) => String(contentOf(post).type || '').toLowerCase() === fallback || String(contentOf(post).task || '').toLowerCase() === fallback)
  return filtered.length ? filtered : fallbackPosts.concat(posts).slice(0, 12)
}

function inferTask(post: SitePost, fallback: TaskKey): TaskKey {
  const raw = String(contentOf(post).task || contentOf(post).type || '').toLowerCase()
  return SITE_CONFIG.tasks.some((task) => task.key === raw) ? raw as TaskKey : fallback
}

function categoryCounts(posts: SitePost[]) {
  const counts = new Map<string, number>()
  for (const post of posts) {
    const category = getEditableCategory(post)
    counts.set(category, (counts.get(category) || 0) + 1)
  }
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8)
}

function stats(posts: SitePost[]) {
  const categories = new Set(posts.map((post) => getEditableCategory(post)).filter(Boolean))
  const local = postsFor(posts, 'listing', 'article').length
  const refs = postsFor(posts, 'pdf', 'article').length
  return [
    ['Records indexed', String(posts.length)],
    ['Category paths', String(categories.size || SITE_CONFIG.tasks.filter((task) => task.enabled).length)],
    ['Local entries', String(local)],
    ['References', String(refs)],
  ]
}

export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = poolFrom(posts, timeSections)
  const lead = pool[0]
  const side = pool.slice(1, 3)
  const directoryRoute = taskRoute('listing', primaryRoute)
  const libraryRoute = taskRoute('pdf', primaryRoute)
  const leadTask = lead ? inferTask(lead, primaryTask) : primaryTask
  const featureHref = lead ? postHref(leadTask, lead, taskRoute(leadTask, primaryRoute)) : primaryRoute

  return (
    <section className="bg-[var(--slot4-page-bg)]">
      <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
        <div className="mb-9 grid gap-5 border-b border-[var(--editable-border)] pb-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <EditableReveal>
            <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{pagesContent.home.hero.badge}</p>
            <h1 className={`${dc.type.heroTitle} mt-3 max-w-5xl`}>{pagesContent.home.hero.title.join(' ')}</h1>
          </EditableReveal>
          <EditableReveal index={1} className="max-w-md lg:justify-self-end">
            <p className="text-sm leading-7 text-[var(--slot4-muted-text)]">{pagesContent.home.hero.description}</p>
            <form action="/search" className="mt-5 flex items-center gap-2 border-b border-[var(--slot4-dark-bg)] pb-2">
              <Search className="h-4 w-4" />
              <input name="q" placeholder={pagesContent.home.hero.searchPlaceholder} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--slot4-muted-text)]" />
              <button className="text-sm font-semibold">Search</button>
            </form>
          </EditableReveal>
        </div>

        <div className={dc.grid.hero}>
          {lead ? (
            <EditableReveal as="article">
              <Link href={featureHref} className="group block">
                <div className="relative aspect-[5.6/4.7] overflow-hidden bg-[var(--slot4-media-bg)]">
                  <img src={getEditablePostImage(lead)} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
                </div>
                <p className="editable-label mt-5 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{getEditableCategory(lead)}</p>
                <h2 className="editable-display mt-2 max-w-4xl text-[2rem] font-normal leading-[1.08] sm:text-[3.55rem]">{lead.title}</h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--slot4-muted-text)]">{getEditableExcerpt(lead, 180)}</p>
              </Link>
            </EditableReveal>
          ) : null}

          <div className="grid content-start gap-6">
            <EditableReveal index={1} className="grid gap-3">
              <Link href={directoryRoute} className={dc.button.primary}>Browse Local Directory <ArrowRight className="h-4 w-4" /></Link>
              <Link href={libraryRoute} className={dc.button.secondary}>Browse Reference Library</Link>
            </EditableReveal>
            {side.map((post, index) => (
              <EditableReveal key={post.id || post.slug} index={index + 2}>
                <CompactIndexCard post={post} href={postHref(inferTask(post, primaryTask), post, taskRoute(inferTask(post, primaryTask), primaryRoute))} index={index} />
              </EditableReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function EditableStoryRail({ primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = poolFrom(posts, timeSections)
  const statRows = stats(pool)
  const cats = categoryCounts(pool)

  return (
    <section className="bg-[var(--slot4-warm)]">
      <div className={`${dc.shell.section} py-10`}>
        <EditableReveal className="grid gap-6 border-y border-[var(--editable-border)] py-8 md:grid-cols-4">
          {statRows.map(([label, value]) => (
            <div key={label}>
              <p className="editable-display text-5xl leading-none">{value}</p>
              <p className="editable-label mt-2 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{label}</p>
            </div>
          ))}
        </EditableReveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-[25%_1fr]">
          <EditableReveal>
            <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">category index</p>
            <h2 className="editable-display mt-2 text-4xl leading-tight">Browse by the way people look things up.</h2>
          </EditableReveal>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cats.map(([category, count], index) => (
              <EditableReveal key={category} index={index} as="article">
                <Link href={primaryRoute} className="group block border-t border-[var(--editable-border)] py-4 transition duration-200 hover:opacity-65">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold">{category}</span>
                    <span className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{count}</span>
                  </div>
                </Link>
              </EditableReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function EditableMagazineSplit({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = poolFrom(posts, timeSections)
  const feature = postsFor(pool, 'listing', primaryTask)[0] || pool[0]
  const magazine = pool.slice(1, 9)
  if (!feature) return null
  const featureTask = inferTask(feature, primaryTask)

  return (
    <>
      <section className="bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]">
        <EditableReveal>
          <EditorialFeatureCard post={feature} href={postHref(featureTask, feature, taskRoute(featureTask, primaryRoute))} label="featured local record" />
        </EditableReveal>
      </section>

      <section className="bg-[var(--slot4-page-bg)]">
        <div className={`${dc.shell.section} ${dc.shell.sectionY}`}>
          <div className={dc.grid.sidebar}>
            <EditableReveal className="space-y-8">
              <SidebarGroup title="magazine">
                <Link href={primaryRoute}>All</Link>
                <Link href={taskRoute('listing', primaryRoute)}>Local Directory</Link>
                <Link href={taskRoute('pdf', primaryRoute)}>Reference Library</Link>
              </SidebarGroup>
              <SidebarGroup title="social">
                <Link href="/contact">Submit a correction</Link>
                <Link href="/create">Publish material</Link>
              </SidebarGroup>
            </EditableReveal>

            <div>
              <EditableReveal className="mb-7 flex items-end justify-between gap-4">
                <div>
                  <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">latest issue</p>
                  <h2 className={dc.type.sectionTitle}>Newly filed records and resources.</h2>
                </div>
                <Link href={primaryRoute} className="hidden text-sm font-semibold transition hover:opacity-55 sm:inline-flex">View all</Link>
              </EditableReveal>
              <div>
                {magazine.slice(0, 5).map((post, index) => (
                  <EditableReveal key={post.id || post.slug} index={index}>
                  <ArticleListCard post={post} href={postHref(inferTask(post, primaryTask), post, taskRoute(inferTask(post, primaryTask), primaryRoute))} index={index} />
                  </EditableReveal>
                ))}
              </div>
            </div>

            <EditableReveal index={2} className="border-t border-[var(--editable-border)] pt-5 lg:border-t-0 lg:pt-0">
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">field note</p>
              <p className="editable-display mt-3 text-[2rem] leading-[1.1]">Records are easier to trust when the useful details are visible before the click.</p>
              <p className="mt-5 text-sm leading-7 text-[var(--slot4-muted-text)]">The home page mixes local entries, downloadable reference material, and editorial updates without flattening everything into one repeated card grid.</p>
            </EditableReveal>
          </div>
        </div>
      </section>
    </>
  )
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = poolFrom(posts, timeSections)
  const refs = postsFor(pool, 'pdf', primaryTask).slice(0, 8)
  const latest = pool.slice(0, 8)

  return (
    <>
      <section className="bg-[var(--slot4-warm)]">
        <div className={`${dc.shell.section} py-14 sm:py-20`}>
          <EditableReveal className="flex items-end justify-between gap-5">
            <div>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">Reference Library</p>
              <h2 className={dc.type.sectionTitle}>Guides and reports, ready to open.</h2>
            </div>
            <Link href={taskRoute('pdf', primaryRoute)} className={dc.button.secondary}>All references</Link>
          </EditableReveal>
          <div className={`${dc.grid.rail} mt-8`}>
            {refs.map((post, index) => (
              <EditableReveal key={post.id || post.slug} index={index} className="w-[260px] shrink-0 snap-start">
                <Link href={postHref(inferTask(post, primaryTask), post, taskRoute(inferTask(post, primaryTask), primaryRoute))} className="group block">
                  <div className="flex aspect-[4/3] items-center justify-center bg-[var(--slot4-panel-bg)]">
                    <FileText className="h-12 w-12 text-[var(--slot4-muted-text)]" />
                  </div>
                  <p className="editable-label mt-4 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{getEditableCategory(post)}</p>
                  <h3 className="mt-2 line-clamp-2 text-lg font-semibold leading-tight">{post.title}</h3>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                </Link>
              </EditableReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--slot4-page-bg)]">
        <div className={`${dc.shell.section} py-14 sm:py-20`}>
          <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
            <EditableReveal>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">how it works</p>
              <h2 className={dc.type.sectionTitle}>Submit once. Give visitors the details they need.</h2>
            </EditableReveal>
            <div>
              {[
                ['01', 'Send a local record', 'Share the service, location, contact routes, hours, and category context that help visitors compare options.'],
                ['02', 'Publish reference material', 'Upload guides, reports, menus, forms, or handbooks with a clean summary and useful metadata.'],
                ['03', 'Keep the archive current', 'Corrections and updates are routed through the same submission paths so older material stays useful.'],
              ].map(([number, title, text], index) => (
                <EditableReveal key={number} index={index} className="border-t border-[var(--editable-border)] py-6">
                  <div className="grid gap-4 sm:grid-cols-[5rem_minmax(0,1fr)]">
                    <span className="editable-display text-5xl leading-none text-[var(--slot4-soft-muted-text)]">{number}</span>
                    <div>
                      <h3 className="text-xl font-semibold">{title}</h3>
                      <p className="mt-2 text-sm leading-7 text-[var(--slot4-muted-text)]">{text}</p>
                    </div>
                  </div>
                </EditableReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--slot4-warm)]">
        <div className={`${dc.shell.section} py-14 sm:py-20`}>
          <EditableReveal className="mb-8">
            <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">latest</p>
            <h2 className={dc.type.sectionTitle}>More from the archive.</h2>
          </EditableReveal>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {latest.slice(0, 8).map((post, index) => (
              <EditableReveal key={post.id || post.slug} index={index}>
                <RailPostCard post={post} href={postHref(inferTask(post, primaryTask), post, taskRoute(inferTask(post, primaryTask), primaryRoute))} index={index} />
              </EditableReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function EditableHomeCta() {
  return (
    <>
      <section className="bg-[var(--slot4-page-bg)]">
        <div className={`${dc.shell.section} py-14 sm:py-20`}>
          <div className="grid gap-8 border-y border-[var(--editable-border)] py-10 lg:grid-cols-[1fr_1.5fr]">
            <EditableReveal>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">questions</p>
              <h2 className={dc.type.sectionTitle}>Before you submit.</h2>
            </EditableReveal>
            <div className="grid gap-5">
              {[
                ['Can I add a local place?', 'Yes. Use the submit flow for a local record with contact details, location, and category context.'],
                ['What can go in the Reference Library?', 'Guides, reports, forms, menus, handbooks, and other downloadable reference material with a useful summary.'],
                ['How are updates handled?', 'Send corrections through the contact page or update a submitted record from your account.'],
              ].map(([q, a], index) => (
                <EditableReveal key={q} index={index} className="border-t border-[var(--editable-border)] pt-5">
                  <h3 className="text-lg font-semibold">{q}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--slot4-muted-text)]">{a}</p>
                </EditableReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--slot4-panel-bg)]">
        <div className={`${dc.shell.section} py-14 sm:py-20`}>
          <EditableReveal className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">join the community</p>
              <h2 className="editable-display mt-3 max-w-4xl text-[2.4rem] leading-[.98] sm:text-[4.8rem]">Have a record or reference worth adding?</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/create" className={dc.button.primary}><UploadCloud className="h-4 w-4" /> Submit</Link>
              <Link href="/contact" className={dc.button.secondary}>Contact us</Link>
            </div>
          </EditableReveal>
        </div>
      </section>
    </>
  )
}

function SidebarGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-3">
      <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{title}</p>
      <div className="grid gap-2 text-sm font-semibold text-[var(--slot4-page-text)] [&_a]:transition [&_a:hover]:opacity-55">{children}</div>
    </div>
  )
}

export function HomePurposeIcons() {
  return (
    <div className="hidden">
      <Building2 />
      <Bookmark />
      <MapPin />
      <CheckCircle2 />
      <FileText />
    </div>
  )
}
