'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { RolUsuario } from '@/lib/data'
import { Field, TextInput } from './primitives'

const ROLES: { id: RolUsuario; label: string }[] = [
  { id: 'alumna', label: 'Alumna' },
  { id: 'profesora', label: 'Profesora' },
  { id: 'duena', label: 'Dueña' },
]

export function LoginForm() {
  const router = useRouter()
  const [rol, setRol] = useState<RolUsuario>('alumna')

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        // TODO: POST /api/auth/login → el backend devuelve el JWT con el rol del usuario.
        // Este selector y la cookie "rol_demo" son solo para navegar la maqueta: borralos al conectar el backend.
        document.cookie = `rol_demo=${rol}; path=/; samesite=lax`
        router.push(rol === 'alumna' ? '/alumna' : '/profesora')
      }}
    >
      <div className="flex flex-col gap-2">
        <span id="rol-demo-label" className="text-xs font-medium text-muted-foreground">
          Vista de demo
        </span>
        <div
          role="radiogroup"
          aria-labelledby="rol-demo-label"
          className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
        >
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={rol === r.id}
              onClick={() => setRol(r.id)}
              className={cn(
                'rounded-md py-2 text-sm font-medium text-muted-foreground',
                rol === r.id && 'bg-card text-foreground shadow-sm',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <Field label="Email" htmlFor="login-email">
        <TextInput id="login-email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Contraseña" htmlFor="login-pass" hint="La primera vez, tu contraseña es tu DNI (solo números).">
        <TextInput id="login-pass" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" size="lg" className="h-11">
        Entrar
      </Button>
      <div className="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
        <Link href="/cambiar-contrasena" className="font-medium text-primary hover:underline">
          Cambiar mi contraseña
        </Link>
        <p>
          ¿Primera vez en el club?{' '}
          <Link href="/registro" className="font-medium text-primary hover:underline">
            Agendá una clase de prueba
          </Link>
        </p>
      </div>
    </form>
  )
}
