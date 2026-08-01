'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

const displayLabel = (key: string, fallback: string) => {
  if (key === 'listing') return 'Local Directory'
  if (key === 'pdf') return 'Reference Library'
  return fallback
}

export function EditableFooter() {
  const taskLinks = SITE_CONFIG.tasks.filter((task) => task.enabled)
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className="bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)]">
      <div className="mx-auto max-w-[var(--editable-container)] px-[18px] py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 border-b border-white/15 pb-12 lg:grid-cols-[1.25fr_.8fr] lg:items-end">
          <div>
            <p className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-white/60">join the community</p>
            <h2 className="editable-display mt-3 max-w-4xl text-[2.4rem] leading-[.98] sm:text-[4.8rem]">
              Save local finds and publish useful reference material.
            </h2>
          </div>
          <div className="lg:justify-self-end">
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-full border border-white/70 px-9 py-2.5 text-sm font-semibold transition duration-200 hover:bg-white hover:text-[var(--slot4-dark-bg)]">
              Get started <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-12 lg:grid-cols-[1.5fr_.8fr_.8fr_.8fr]">
          <div>
            <Link href="/" className="editable-display text-3xl leading-none">{SITE_CONFIG.name}</Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/68">
              {globalContent.footer?.description || 'A local discovery platform for trusted records, useful guides, and community reference material.'}
            </p>
           
          </div>

          <FooterColumn title="Discovery">
            {taskLinks.map((task) => (
              <Link key={task.key} href={task.route} className="footer-link">
                {displayLabel(task.key, task.label)}
              </Link>
            ))}
          </FooterColumn>

          <FooterColumn title="Resources">
            <Link href="/about" className="footer-link">About</Link>
            <Link href="/search" className="footer-link">Search</Link>
            <Link href="/contact" className="footer-link">Contact</Link>
          </FooterColumn>

          <FooterColumn title="Account">
            {session ? (
              <>
                <Link href="/create" className="footer-link">Submit</Link>
                <button type="button" onClick={logout} className="footer-link text-left">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="footer-link">Sign in</Link>
                <Link href="/signup" className="footer-link">Get started</Link>
              </>
            )}
          </FooterColumn>
        </div>

        <div className="flex flex-col gap-5 border-t border-white/15 pt-7 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {SITE_CONFIG.name}. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/about" className="transition hover:text-white">Information</Link>
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
          </div>
        </div>
      </div>
      <style jsx>{`
        .footer-link {
          display: inline-flex;
          color: rgba(245, 246, 245, .68);
          font-size: .875rem;
          line-height: 1.4;
          transition: color .2s var(--ease-premium), opacity .2s var(--ease-premium);
        }
        .footer-link:hover {
          color: rgb(245, 246, 245);
        }
      `}</style>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="editable-label text-[10px] font-semibold uppercase tracking-[0.05em] text-white/45">{title}</h3>
      <div className="mt-5 grid gap-3">{children}</div>
    </div>
  )
}
