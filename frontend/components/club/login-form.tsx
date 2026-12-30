'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Field, TextInput } from './primitives'

// Usuarios de prueba (alumna entra directo a /alumna, profesora y duena entran a /profesora)
const USUARIOS_MOCK = [
  { dni: '44972709', password: '44972709', rol: 'alumna' as const, debeCambiarPassword: false },
  { dni: '35111222', password: 'profe', rol: 'profesora' as const, debeCambiarPassword: false },
  { dni: '28333444', password: 'duena', rol: 'duena' as const, debeCambiarPassword: false },
]

export function LoginForm() {
  const router = useRouter()
  const [dni, setDni] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const dniLimpio = dni.replace(/\D/g, '')

    try {
      const user = USUARIOS_MOCK.find((u) => u.dni === dniLimpio)

      if (!user || password !== user.password) {
        setError('DNI o contraseña incorrectos.')
        return
      }

      // Guarda el rol en la cookie para que app/profesora/layout.tsx muestre o no el menú de dueña
      document.cookie = `rol_demo=${user.rol}; path=/; samesite=lax`
      localStorage.setItem('rol_demo', user.rol)

      // Si querés obligar a cambiar la contraseña en el primer ingreso, cambiá debeCambiarPassword a true
      if (user.debeCambiarPassword) {
        router.push('/cambiar-contrasena')
        return
      }

      // Redirección directa según el rol
      if (user.rol === 'alumna') {
        router.push('/alumna')
      } else {
        // Tanto profesora como duena van a /profesora
        router.push('/profesora')
      }
    } catch {
      setError('Ocurrió un error al iniciar sesión. Intentá de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="flex flex-col gap-5 [&_label]:text-white [&_p:not([role=alert])]:text-white [&_input]:bg-white [&_input]:text-black [&_label]:text-lg [&_input]:text-lg [&_p]:text-base" onSubmit={handleSubmit}>
      <Field label="DNI" htmlFor="login-dni">
        <TextInput
          id="login-dni"
          name="dni"
          type="text"
          inputMode="numeric"
          placeholder="Ej: 45760890"
          value={dni}
          onChange={(e) => setDni(e.target.value)}
          required
        />
      </Field>

      <Field
        label="Contraseña"
        htmlFor="login-pass"
        hint="La primera vez, tu contraseña es tu DNI (solo números)."
      >
        <TextInput
          id="login-pass"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </Field>

      {error && (
        <p className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="h-12 rounded-full bg-[#6d28d9] font-semibold text-white transition hover:bg-[#5b21b6] focus-visible:border-[#6d28d9] focus-visible:ring-[#a855f7]/40  cursor-pointer transition-all duration-150 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/40 active:translate-y-0.5 active:shadow-none"
        disabled={loading}
      >
        {loading ? 'Ingresando...' : 'Entrar'}
      </Button>

      <div className="flex flex-col items-center gap-2 text-center text-sm text-white/90">
        <Link href="/cambiar-contrasena" className="font-medium text-black hover:underline">
          Cambiar mi contraseña
        </Link>
        <p>
          ¿Primera vez en el club?{' '}
          <Link href="/registro" className="font-medium text-black hover:underline">
            Agendá una clase de prueba
          </Link>
        </p>
      </div>
    </form>
  )
}