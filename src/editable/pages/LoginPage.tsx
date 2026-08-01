import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Sign in', description: pagesContent.auth.login.metadataDescription })
}

export default function LoginPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-panel-bg)]">
        <section className={`${dc.shell.section} grid min-h-[calc(100vh-9rem)] gap-0 py-10 lg:grid-cols-[1fr_.85fr]`}>
          <div className="flex flex-col justify-between bg-[var(--slot4-dark-bg)] p-8 text-[var(--slot4-dark-text)] sm:p-10">
            <div>
              <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-white/60">{pagesContent.auth.login.badge}</p>
              <h1 className="editable-display mt-4 max-w-3xl text-[2.75rem] leading-[.98] sm:text-[5rem]">{pagesContent.auth.login.title}</h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-white/68">{pagesContent.auth.login.description}</p>
            </div>
            <div className="mt-12 grid gap-4 border-t border-white/15 pt-6 text-sm leading-7 text-white/68">
              <p>Submit Local Directory records.</p>
              <p>Publish Reference Library material.</p>
              <p>Return to saved finds and drafts.</p>
            </div>
          </div>
          <div className="bg-[var(--slot4-surface-bg)] p-8 sm:p-10 lg:self-stretch">
            <h2 className="editable-display text-3xl leading-tight">{pagesContent.auth.login.formTitle}</h2>
            <EditableLocalLoginForm />
            <p className="mt-6 text-sm text-[var(--slot4-muted-text)]">
              New here? <Link href="/signup" className="font-semibold text-[var(--slot4-page-text)] underline underline-offset-4">{pagesContent.auth.login.createCta}</Link>
            </p>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
