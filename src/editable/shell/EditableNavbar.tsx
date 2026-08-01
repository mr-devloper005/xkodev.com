'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogIn, Menu, PlusCircle, Search, UserPlus, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`sticky top-0 z-50 bg-[var(--editable-nav-bg)] text-[var(--editable-nav-text)] transition duration-200 ${scrolled ? 'border-b border-[var(--editable-border)] shadow-[0_12px_40px_rgba(38,44,41,0.08)]' : 'border-b border-transparent'}`}>
      <nav className="mx-auto grid min-h-[72px] w-full max-w-[var(--editable-container)] grid-cols-[1fr_auto_1fr] items-center gap-4 px-[18px] sm:px-6">
        <Link href="/" className="group min-w-0 justify-self-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--slot4-accent)]">
          <span className="editable-display flex items-center gap-2 text-2xl leading-none">
            <img src="/favicon.ico" alt="Logo" className="h-8 w-8" />
            {SITE_CONFIG.name}
          </span>
          <span className="editable-label mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--slot4-muted-text)] sm:block">
            {globalContent.nav?.tagline || SITE_CONFIG.tagline}
          </span>
        </Link>

        <div className="hidden items-center gap-7 justify-self-center md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`editable-label text-sm font-medium transition duration-200 hover:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--slot4-accent)] ${active ? 'text-[var(--slot4-page-text)]' : 'text-[var(--slot4-muted-text)]'}`}
              >
                {item.label}
              </Link>
            )
          })}
        </div>

        <div className="flex items-center justify-end gap-2 justify-self-end">
          <Link
            href="/search"
            aria-label="Search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] transition duration-200 hover:bg-[var(--slot4-dark-bg)] hover:text-[var(--slot4-dark-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--slot4-accent)]"
          >
            <Search className="h-4 w-4" />
          </Link>
          {session ? (
            <>
              <Link href="/create" className="hidden items-center gap-2 rounded-full border border-[var(--slot4-dark-bg)] px-4 py-2 text-xs font-semibold transition duration-200 hover:bg-[var(--slot4-dark-bg)] hover:text-[var(--slot4-dark-text)] sm:inline-flex">
                <PlusCircle className="h-3.5 w-3.5" /> Submit
              </Link>
              <button type="button" onClick={logout} className="hidden px-3 py-2 text-sm font-medium text-[var(--slot4-muted-text)] transition duration-200 hover:text-[var(--slot4-page-text)] sm:inline-flex">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden items-center gap-2 px-3 py-2 text-sm font-medium text-[var(--slot4-muted-text)] transition duration-200 hover:text-[var(--slot4-page-text)] sm:inline-flex">
                <LogIn className="h-3.5 w-3.5" /> Sign in
              </Link>
              <Link href="/signup" className="hidden items-center gap-2 rounded-full border border-[var(--slot4-dark-bg)] px-4 py-2 text-xs font-semibold transition duration-200 hover:bg-[var(--slot4-dark-bg)] hover:text-[var(--slot4-dark-text)] sm:inline-flex">
                <UserPlus className="h-3.5 w-3.5" /> Get started
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] bg-transparent transition duration-200 hover:bg-[var(--slot4-dark-bg)] hover:text-[var(--slot4-dark-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--slot4-accent)] md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <div className={`fixed inset-0 z-40 bg-[var(--slot4-panel-bg)] px-[18px] pt-24 transition duration-300 md:hidden ${open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'}`}>
        <button type="button" onClick={() => setOpen(false)} className="absolute right-[18px] top-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)]" aria-label="Close menu">
          <X className="h-4 w-4" />
        </button>
        <div className="grid gap-4">
          {[{ label: 'Home', href: '/' }, ...navItems, { label: 'Search', href: '/search' }, ...(session ? [{ label: 'Submit', href: '/create' }] : [{ label: 'Sign in', href: '/login' }, { label: 'Get started', href: '/signup' }])].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="editable-display border-b border-[var(--editable-border)] py-4 text-4xl leading-none transition duration-200 hover:opacity-55"
            >
              {item.label}
            </Link>
          ))}
          {session ? (
            <button type="button" onClick={() => { logout(); setOpen(false) }} className="editable-display border-b border-[var(--editable-border)] py-4 text-left text-4xl leading-none">
              Logout
            </button>
          ) : null}
        </div>
      </div>
    </header>
  )
}
