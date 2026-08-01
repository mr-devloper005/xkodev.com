import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export default function AboutPage() {
  const enabled = SITE_CONFIG.tasks.filter((task) => task.enabled).length
  return (
    <EditableSiteShell>
      <main>
        <section className={`${dc.shell.section} py-12 sm:py-16`}>
          <div className="grid gap-8 border-b border-[var(--editable-border)] pb-10 lg:grid-cols-[1fr_.55fr] lg:items-end">
            <div>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{pagesContent.about.badge}</p>
              <h1 className="editable-display mt-4 max-w-5xl text-[2.75rem] leading-[.98] sm:text-[5.5rem]">{pagesContent.about.title}</h1>
            </div>
            <p className="text-sm leading-7 text-[var(--slot4-muted-text)]">{pagesContent.about.description}</p>
          </div>
        </section>

        <section className={`${dc.shell.section} pb-16`}>
          <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)_320px]">
            <aside className="space-y-3">
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">standards</p>
              <p className="text-sm leading-7 text-[var(--slot4-muted-text)]">Every surface is written for practical use: compare, contact, open, save, and update.</p>
            </aside>
            <article className="space-y-6 text-lg leading-8">
              {pagesContent.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </article>
            <aside className="border-t border-[var(--editable-border)] pt-5 lg:border-t-0 lg:pt-0">
              <p className="editable-display text-6xl leading-none">{enabled}</p>
              <p className="editable-label mt-2 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">active sections</p>
            </aside>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-[35%_1fr_1fr]">
            {pagesContent.about.values.map((value, index) => (
              <article key={value.title} className="border-t border-[var(--editable-border)] pt-5">
                <span className="editable-display text-4xl text-[var(--slot4-soft-muted-text)]">{String(index + 1).padStart(2, '0')}</span>
                <h2 className="mt-4 text-xl font-semibold">{value.title}</h2>
                <p className="mt-3 text-sm leading-7 text-[var(--slot4-muted-text)]">{value.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[var(--slot4-panel-bg)]">
          <div className={`${dc.shell.section} grid gap-8 py-14 lg:grid-cols-[1fr_auto] lg:items-center`}>
            <div>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">review rhythm</p>
              <h2 className="editable-display mt-3 max-w-4xl text-[2.35rem] leading-[.98] sm:text-[4.5rem]">Local records and references stay useful when updates are easy to send.</h2>
            </div>
            <div className="grid gap-3 text-sm leading-6 text-[var(--slot4-muted-text)]">
              {['Submission context is preserved.', 'Corrections are welcome.', 'Useful fields stay visible.'].map((item) => (
                <p key={item} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0" /> {item}</p>
              ))}
              <Link href="/contact" className={`${dc.button.primary} mt-3`}>Send an update <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
