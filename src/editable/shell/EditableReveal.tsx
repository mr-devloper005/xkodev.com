'use client'

import { type ElementType, type ReactNode, useEffect, useRef, useState } from 'react'

export function EditableReveal({
  children,
  index = 0,
  className = '',
  as,
}: {
  children: ReactNode
  index?: number
  className?: string
  as?: ElementType
}) {
  const Component = as || 'div'
  const ref = useRef<HTMLElement | null>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
    const node = ref.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Component
      ref={ref as never}
      data-mounted={mounted ? 'true' : undefined}
      className={`editable-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: mounted ? `${Math.min(index, 8) * 45}ms` : undefined }}
    >
      {children}
    </Component>
  )
}
