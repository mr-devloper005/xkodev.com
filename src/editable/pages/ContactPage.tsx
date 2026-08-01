'use client'

import { FileText, Mail, MapPin } from 'lucide-react'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

const lanes = [
  { icon: MapPin, title: 'Local record updates', body: 'Send corrections for location, contact routes, hours, categories, or ownership context.' },
  { icon: FileText, title: 'Reference submissions', body: 'Share guides, reports, forms, or other reference material that should be reviewed for the archive.' },
  { icon: Mail, title: 'Coverage questions', body: 'Ask about categories, review standards, partnerships, or a missing area of the platform.' },
]

export default function ContactPage() {
  return (
    <EditableSiteShell>
      <main>
        <section className={`${dc.shell.section} py-12 sm:py-16`}>
          <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-start">
            <aside>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">{pagesContent.contact.eyebrow}</p>
              <h1 className="editable-display mt-4 text-[2.75rem] leading-[.98] sm:text-[5rem]">{pagesContent.contact.title}</h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-[var(--slot4-muted-text)]">{pagesContent.contact.description}</p>
              <div className="mt-10 grid gap-5">
                {lanes.map((lane) => (
                  <article key={lane.title} className="border-t border-[var(--editable-border)] pt-5">
                    <lane.icon className="h-5 w-5 text-[var(--slot4-muted-text)]" />
                    <h2 className="mt-3 text-xl font-semibold">{lane.title}</h2>
                    <p className="mt-2 text-sm leading-7 text-[var(--slot4-muted-text)]">{lane.body}</p>
                  </article>
                ))}
              </div>
              <div className="mt-10 border-y border-[var(--editable-border)] py-5">
                <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)]">response note</p>
                <p className="mt-2 text-sm leading-7 text-[var(--slot4-muted-text)]">Clear requests with names, links, and category context are easiest to review.</p>
              </div>
            </aside>

            <section className="border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-5 sm:p-8">
              <h2 className="editable-display text-3xl leading-tight">{pagesContent.contact.formTitle}</h2>
              <EditableContactLeadForm />
            </section>
          </div>
        </section>

        <section className="bg-[var(--slot4-panel-bg)]">
          <div className={`${dc.shell.section} grid gap-6 py-12 md:grid-cols-3`}>
            {[
              ['Can I correct an existing entry?', 'Yes. Include the entry name, the corrected detail, and any source link that helps us verify it.'],
              ['Can I suggest a category?', 'Yes. Category requests help shape the index when enough local material exists.'],
              ['Can I send reference material?', 'Yes. Include a title, summary, source context, and why the material is useful.'],
            ].map(([q, a]) => (
              <article key={q} className="border-t border-[var(--editable-border)] pt-5">
                <h3 className="text-lg font-semibold">{q}</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--slot4-muted-text)]">{a}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
