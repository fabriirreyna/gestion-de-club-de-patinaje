'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function ProfesoraLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [rol, setRol] = useState<string | null>(null)

  useEffect(() => {
    // Leemos la cookie "rol_demo" que guardó el LoginForm
    const rolStorage = localStorage.getItem('rol_demo')
    const match = document.cookie.match(/(?:^|;\s*)rol_demo=([^;]+)/)
    const rolActual = match ? match[1] : null

    if (!rolActual) {
      router.push('/')
      return
    }

    // Si una alumna intenta entrar a /profesora a mano, la devolvemos a su panel
    if (rolActual === 'alumna') {
      router.push('/alumna')
      return
    }

    // Si una profesora (no dueña) intenta entrar a /profesora/profesoras a mano, la devolvemos a /profesora
    if (pathname.startsWith('/profesora/profesoras') && rolActual !== 'duena') {
      router.push('/profesora')
      return
    }

    setRol(rolActual)
  }, [router, pathname])

  if (!rol) return null

  const esDuena = rol === 'duena'

  const links = [
    { href: '/profesora', label: 'Inicio' },
    { href: '/profesora/alumnas', label: 'Alumnas' },
    { href: '/profesora/asistencia', label: 'Asistencia' },
    { href: '/profesora/pagos', label: 'Pagos' },
    { href: '/profesora/eventos', label: 'Eventos' },
    ...(esDuena ? [{ href: '/profesora/profesoras', label: 'Profesoras' }] : []),
  ]

  function handleLogout() {
    document.cookie = 'rol_demo=; path=/; max-age=0'
    localStorage.removeItem('rol_demo')
    router.push('/')
  }

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex w-full flex-col gap-4 border-b bg-card p-4 md:w-60 md:border-r md:border-b-0">
        <div className="font-bold text-lg">Estrella Patín</div>
        <nav className="flex flex-row flex-wrap gap-1 md:flex-col">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted',
                pathname === link.href ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'text-muted-foreground',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-auto rounded-md px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:bg-muted"
        >
          Cerrar sesión
        </button>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}