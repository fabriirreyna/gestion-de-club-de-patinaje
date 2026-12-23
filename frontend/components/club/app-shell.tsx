'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut, Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> }

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Star className="size-4 fill-current" aria-hidden />
      </span>
      <span className="font-heading text-lg leading-none font-bold tracking-tight">
        Estrella <span className="text-accent">Patín</span>
      </span>
    </Link>
  )
}

export function AppShell({
  nav,
  user,
  children,
}: {
  nav: NavItem[]
  user: { nombre: string; rol: string }
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Logo />
          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground',
                    active && 'bg-secondary text-primary hover:bg-secondary hover:text-primary',
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm leading-tight font-medium">{user.nombre}</p>
              <p className="text-xs text-muted-foreground">{user.rol}</p>
            </div>
            <Link
              href="/"
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <LogOut className="size-5" aria-hidden />
              <span className="sr-only">Cerrar sesión</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 pt-6 pb-28 md:px-6 lg:pb-10">
        {children}
      </main>

      {nav.length > 1 && (
        <nav
          aria-label="Principal móvil"
          className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur lg:hidden"
        >
          <ul className="mx-auto flex max-w-xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
            {nav.map((item) => {
              const active = pathname === item.href
              return (
                <li key={item.href} className="flex-1">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground',
                      active && 'text-primary',
                    )}
                  >
                    <item.icon className="size-5" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </div>
  )
}

export function PageHeading({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">{title}</h1>
        {description && <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>}
      </div>
      {action}
    </div>
  )
}
