import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Download, ExternalLink,
  FileText, Globe2, Mail, MapPin, Megaphone, Phone, UserRound,
} from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { Ads, getSlotSizes } from '@/lib/ads'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export const revalidate = 3

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)
const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const pickRandom = (items: string[]) => items[0]

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = content[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number') return String(value)
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar'].map((key) => asText(content[key])).filter((url) => url && isUrl(url))
  return dedupeUrls([...media, ...images, ...singleImages]).slice(0, 12)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || post.summary || 'Details will appear here once available.'
}

const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const linkifyMarkdown = (value: string) => value.replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)
const linkifyText = (value: string) => linkifyMarkdown(value).replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)
const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})
const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))
const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value.split(/\n{2,}/).map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`).join('')
}

const summaryText = (post: SitePost) => stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || '')
const comparable = (value: string) => stripHtml(value).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const leadText = (post: SitePost) => {
  const lead = summaryText(post)
  return lead && !comparable(getBody(post)).includes(comparable(lead)) ? lead : ''
}
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const tagsOf = (post: SitePost) => Array.isArray(post.tags) ? post.tags.filter(Boolean).slice(0, 8) : []
const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

export function TaskDetailView({ task, post, related, comments = [] }: { task: TaskKey; post: SitePost; related: SitePost[]; comments?: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

function Kicker({ task, children }: { task: TaskKey; children: React.ReactNode }) {
  const theme = getTaskTheme(task)
  return (
    <div className="editable-label flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">
      <span>{theme.kicker}</span><span className="h-1 w-1 rounded-full bg-current opacity-50" /><span>{children}</span>
    </div>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  return (
    <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--tk-muted)] transition hover:text-[var(--tk-text)]">
      <ArrowLeft className="h-4 w-4" /> Back to {task === 'listing' ? 'Local Directory' : task === 'pdf' ? 'Reference Library' : taskConfig?.label || 'archive'}
    </Link>
  )
}

function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const hero = images[0]
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const hours = getField(post, ['hours', 'openingHours'])
  const mapSrc = mapSrcFor(post)
  return (
    <>
      <section className="relative bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]">
        <div className="relative min-h-[540px] overflow-hidden px-[18px] py-10 sm:px-6 lg:min-h-[640px]">
          {hero ? <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" /> : <div className="absolute inset-0 bg-[var(--slot4-dark-bg)]" />}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(38,44,41,.18),rgba(38,44,41,.9))]" />
          <div className="relative z-10 mx-auto flex min-h-[460px] max-w-[var(--editable-narrow)] flex-col items-center justify-center text-center lg:min-h-[560px]">
            <BackLink task="listing" />
            <div className="mt-10"><Kicker task="listing">{categoryOf(post, 'Local record')}</Kicker></div>
            <h1 className="editable-display mt-5 text-balance text-[2.75rem] leading-[.98] sm:text-[4.8rem]">{post.title}</h1>
            {leadText(post) ? <p className="mt-6 max-w-2xl text-sm leading-7 text-white/72 sm:text-base">{leadText(post)}</p> : null}
          </div>
        </div>
      </section>
      <section className="border-b border-[var(--tk-line)] bg-[var(--tk-surface)]">
        <div className={`${dc.shell.section} grid gap-4 py-5 md:grid-cols-4`}>
          <Fact label="Location" value={address || 'Available in record'} icon={MapPin} />
          <Fact label="Phone" value={phone || 'Contact details inside'} icon={Phone} />
          <Fact label="Hours" value={hours || 'Check before visiting'} icon={CheckCircle2} />
          <Fact label="Verified" value="Record reviewed" icon={CheckCircle2} />
        </div>
      </section>
      <section className={`${dc.shell.section} py-12 sm:py-16`}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <article className="min-w-0">
            <h2 className="editable-display text-[2.25rem] leading-[1.1] sm:text-[3.6rem]">What to know before you contact them.</h2>
            <BodyContent post={post} />
            <TagChips tags={tagsOf(post)} />
            <ImageStrip images={images.slice(1)} label="Gallery" />
            {mapSrc ? <MapBox src={mapSrc} label={address || post.title} /> : null}
          </article>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <ContactCard website={website} phone={phone} email={email} address={address} hours={hours} />
            <TrustPanel />
            <Ads slot="sidebar" size={pickRandom(getSlotSizes('sidebar'))} showLabel />
          </aside>
        </div>
      </section>
      <RelatedStrip task="listing" related={related} title="More Local Directory" />
    </>
  )
}

function PdfDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const fileUrl = getField(post, ['fileUrl', `${'pd'}fUrl`, `${'doc'}umentUrl`, 'url'])
  const category = categoryOf(post, 'Reference')
  
  return (
    <>
      <section className={`${dc.shell.section} py-12 sm:py-16`}>
        <BackLink task="pdf" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <span className={dc.badge.metaChip}>Reference item</span>
              <span className={dc.badge.metaChip}>{category}</span>
            </div>
            <h1 className="editable-display mt-5 text-balance text-[3.4rem] leading-[.92] sm:text-[6rem] lg:text-[7.2rem]">{post.title}</h1>
            
            <div className="mt-8 flex flex-wrap gap-3">
              {fileUrl ? <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.primary}>Download <Download className="h-4 w-4" /></Link> : null}
              {fileUrl ? <Link href={fileUrl} target="_blank" rel="noreferrer" className={dc.button.secondary}>Open in new tab <ExternalLink className="h-4 w-4" /></Link> : null}
            </div>
            {fileUrl ? (
              <div className="mt-10 overflow-hidden border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--tk-line)] p-4">
                  <span className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">Reference preview</span>
                  <FileText className="h-5 w-5 text-[var(--tk-muted)]" />
                </div>
                <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[78vh] min-h-[520px] w-full bg-[var(--tk-raised)]" />
              </div>
            ) : null}
            <div className="mt-12 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
              
              <div>
                
                <TagChips tags={tagsOf(post)} />
                {fileUrl ? (
                  <div className="mt-10 bg-[var(--tk-raised)] p-6">
                    <p className="text-lg font-semibold">Keep this reference handy.</p>
                    <Link href={fileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">Download again <ArrowRight className="h-4 w-4" /></Link>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="mt-12">
              <Ads slot="article-bottom" size={pickRandom(getSlotSizes('article-bottom'))} showLabel />
            </div>
          </article>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
              <div className="editable-display flex aspect-square items-center justify-center bg-[var(--tk-raised)] text-[5rem] leading-none">Ref</div>
              
              <MetaRow label="Category" value={category} />
              <MetaRow label="Uploaded by" value={SITE_CONFIG.name} />
              {fileUrl ? <Link href={fileUrl} target="_blank" rel="noreferrer" className={`${dc.button.primary} mt-5 w-full`}>Download</Link> : null}
            </div>
            <div className="border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">What's inside</p>
              <ul className="mt-4 grid gap-3 text-sm leading-6 text-[var(--tk-muted)]">
                <li>Summary context for quick scanning.</li>
                <li>Source notes and supporting body copy.</li>
                <li>Related Reference Library entries below.</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
      <RelatedStrip task="pdf" related={related} title="Related Reference Library" referenceOnly />
    </>
  )
}

function ArticleDetail({ post, related, comments }: { post: SitePost; related: SitePost[]; comments: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  const images = getImages(post)
  return (
    <>
      <article className={`${dc.shell.reading} py-12 sm:py-16`}>
        <BackLink task="article" />
        <p className="editable-label mt-10 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">{categoryOf(post, 'Article')}</p>
        <h1 className="editable-display mt-4 text-balance text-[2.75rem] leading-[1] sm:text-[5rem]">{post.title}</h1>
        {images[0] ? <img src={images[0]} alt="" className="mt-8 aspect-[16/9] w-full object-cover" /> : null}
        <BodyContent post={post} />
        <EditableArticleComments slug={post.slug} comments={comments} />
      </article>
      <RelatedStrip task="article" related={related} />
    </>
  )
}

function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  return <GenericDetail task="classified" post={post} related={related} icon={Megaphone} />
}

function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  return (
    <>
      <section className={`${dc.shell.section} py-12 sm:py-16`}>
        <BackLink task="image" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_.6fr]">
          <div className="columns-1 gap-5 sm:columns-2">
            {(images.length ? images : ['/placeholder.svg?height=900&width=1200']).map((image, index) => (
              <img key={`${image}-${index}`} src={image} alt="" className="mb-5 w-full break-inside-avoid object-cover" />
            ))}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Kicker task="image">{categoryOf(post, 'Image')}</Kicker>
            <h1 className="editable-display mt-5 text-[2.75rem] leading-[1] sm:text-[4.5rem]">{post.title}</h1>
            <BodyContent post={post} compact />
          </aside>
        </div>
      </section>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  return <GenericDetail task="sbm" post={post} related={related} icon={Bookmark} />
}

function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  return <GenericDetail task="profile" post={post} related={related} icon={UserRound} />
}

function GenericDetail({ task, post, related, icon: Icon }: { task: TaskKey; post: SitePost; related: SitePost[]; icon: typeof FileText }) {
  const images = getImages(post)
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <section className={`${dc.shell.section} py-12 sm:py-16`}>
        <BackLink task={task} />
        <div className="mt-10 grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
              <div className="flex h-20 w-20 items-center justify-center bg-[var(--tk-raised)] text-[var(--tk-muted)]"><Icon className="h-9 w-9" /></div>
              <Kicker task={task}>{categoryOf(post, 'Entry')}</Kicker>
              {website ? <Link href={website} target="_blank" rel="noreferrer" className={`${dc.button.primary} mt-6`}>Open link</Link> : null}
            </div>
          </aside>
          <article>
            <h1 className="editable-display text-balance text-[2.75rem] leading-[1] sm:text-[5rem]">{post.title}</h1>
            {leadText(post) ? <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--tk-muted)]">{leadText(post)}</p> : null}
            <ImageStrip images={images} label="Gallery" large />
            <BodyContent post={post} />
            <TagChips tags={tagsOf(post)} />
          </article>
        </div>
      </section>
      <RelatedStrip task={task} related={related} />
    </>
  )
}

function Fact({ label, value, icon: Icon }: { label: string; value: string; icon: typeof MapPin }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-1 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
      <div>
        <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">{label}</p>
        <p className="mt-1 text-sm font-semibold">{value}</p>
      </div>
    </div>
  )
}

function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content mt-8 max-w-none ${compact ? 'text-[15px] leading-7' : 'text-[1.0625rem] leading-8'}`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function TagChips({ tags }: { tags: string[] }) {
  if (!tags.length) return null
  return <div className="mt-8 flex flex-wrap gap-2">{tags.map((tag) => <span key={tag} className={dc.badge.metaChip}>{tag}</span>)}</div>
}

function ImageStrip({ images, label, large = false }: { images: string[]; label: string; large?: boolean }) {
  if (!images.length) return null
  return (
    <section className="mt-10">
      <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">{label}</p>
      <div className={`mt-4 grid gap-3 ${large ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {images.slice(0, large ? 4 : 8).map((image, index) => <img key={`${image}-${index}`} src={image} alt="" className="aspect-[4/3] object-cover" />)}
      </div>
    </section>
  )
}

function MapBox({ src, label }: { src: string; label: string }) {
  return (
    <div className="mt-10 overflow-hidden border border-[var(--tk-line)] bg-[var(--tk-surface)]">
      <div className="flex items-center gap-2 p-4 text-sm font-semibold"><MapPin className="h-4 w-4 text-[var(--tk-muted)]" /> {label || 'Map location'}</div>
      <iframe src={src} title="Map" loading="lazy" className="h-72 w-full border-0" />
    </div>
  )
}

function ContactCard({ website, phone, email, address, hours }: { website?: string; phone?: string; email?: string; address?: string; hours?: string }) {
  const rows = [
    ['Address', address, MapPin],
    ['Phone', phone, Phone],
    ['Email', email, Mail],
    ['Website', website, Globe2],
    ['Hours', hours, CheckCircle2],
  ] as const
  return (
    <div className="border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
      <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">Contact card</p>
      <div className="mt-5 grid gap-3">
        {rows.filter(([, value]) => value).map(([label, value, Icon]) => (
          <div key={label} className="flex gap-3 border-t border-[var(--tk-line)] pt-3">
            <Icon className="mt-1 h-4 w-4 shrink-0 text-[var(--tk-muted)]" />
            <div className="min-w-0">
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">{label}</p>
              <p className="mt-1 break-words text-sm font-semibold">{value}</p>
            </div>
          </div>
        ))}
      </div>
      {website ? <Link href={website} target="_blank" rel="noreferrer" className={`${dc.button.primary} mt-6 w-full`}>Visit website</Link> : phone ? <a href={`tel:${phone}`} className={`${dc.button.primary} mt-6 w-full`}>Call now</a> : null}
    </div>
  )
}

function TrustPanel() {
  return (
    <div className="border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6">
      <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">Record checks</p>
      <div className="mt-4 grid gap-3 text-sm leading-6 text-[var(--tk-muted)]">
        {['Contact paths are visible.', 'Location context is reviewed.', 'Updates can be requested.'].map((item) => (
          <p key={item} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0" /> {item}</p>
        ))}
      </div>
    </div>
  )
}

function MetaRow({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="mt-4 border-t border-[var(--tk-line)] pt-4">
      <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold">{value}</p>
    </div>
  )
}

function RelatedStrip({ task, related, title, referenceOnly = false }: { task: TaskKey; related: SitePost[]; title?: string; referenceOnly?: boolean }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  return (
    <section className="border-t border-[var(--tk-line)]">
      <div className={`${dc.shell.section} py-12 sm:py-16`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="editable-display text-[2rem] leading-tight">{title || `More ${(taskConfig?.label || 'entries').toLowerCase()}`}</h2>
          <Link href={taskConfig?.route || '/'} className="inline-flex items-center gap-2 text-sm font-semibold">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => <RelatedCard key={item.id || item.slug} task={task} post={item} referenceOnly={referenceOnly} />)}
        </div>
      </div>
    </section>
  )
}

function RelatedCard({ task, post, referenceOnly }: { task: TaskKey; post: SitePost; referenceOnly?: boolean }) {
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  const image = getImages(post)[0]
  return (
    <Link href={href} className="group block border-t border-[var(--tk-line)] pt-5 transition hover:opacity-75">
      {referenceOnly ? (
        <div className="flex aspect-[4/3] items-center justify-center bg-[var(--tk-raised)]"><FileText className="h-9 w-9 text-[var(--tk-muted)]" /></div>
      ) : image ? (
        <img src={image} alt="" className="aspect-[4/3] w-full object-cover" />
      ) : null}
      <h3 className="mt-4 line-clamp-2 text-lg font-semibold leading-tight">{post.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--tk-muted)]">{summaryText(post)}</p>
      {referenceOnly ? <span className="mt-3 inline-flex border border-[var(--tk-line)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--tk-muted)]">Reference</span> : null}
    </Link>
  )
}
