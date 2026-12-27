'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, TextInput } from './primitives'

const MIN_LENGTH = 8

export function ChangePasswordForm() {
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  if (done) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center">
        <CheckCircle2 className="size-8 text-primary" aria-hidden />
        <p className="font-semibold">Contraseña actualizada</p>
        <p className="text-sm text-muted-foreground">Ya podés entrar con tu nueva contraseña.</p>
        <Button render={<Link href="/" />} size="lg" className="mt-2 px-4">
          Volver a iniciar sesión
        </Button>
      </div>
    )
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        const dni = String(fd.get('dni')).replace(/\D/g, '')
        const actual = String(fd.get('actual'))
        const nueva = String(fd.get('nueva'))
        const confirmar = String(fd.get('confirmar'))

        if (!dni) return setError('Ingresá tu DNI.')
        if (nueva.length < MIN_LENGTH) {
          return setError(`La nueva contraseña debe tener al menos ${MIN_LENGTH} caracteres.`)
        }
        if (nueva !== confirmar) return setError('Las contraseñas nuevas no coinciden.')
        if (nueva === actual) return setError('La nueva contraseña tiene que ser distinta a la actual.')

        setError(null)
        // TODO: PATCH /api/auth/password { dni, actual, nueva } → el backend verifica con bcrypt y guarda el nuevo hash
        setDone(true)
      }}
    >
      <Field label="DNI" htmlFor="cp-dni">
        <TextInput
          id="cp-dni"
          name="dni"
          type="text"
          inputMode="numeric"
          placeholder="Ej: 45760890"
          autoComplete="username"
          required
        />
      </Field>

      <Field
        label="Contraseña actual"
        htmlFor="cp-actual"
        hint="Si nunca la cambiaste, es tu DNI (solo números)."
      >
        <TextInput
          id="cp-actual"
          name="actual"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>

      <Field
        label="Nueva contraseña"
        htmlFor="cp-nueva"
        hint={`Mínimo ${MIN_LENGTH} caracteres.`}
      >
        <TextInput
          id="cp-nueva"
          name="nueva"
          type="password"
          autoComplete="new-password"
          minLength={MIN_LENGTH}
          required
        />
      </Field>

      <Field label="Repetí la nueva contraseña" htmlFor="cp-confirmar">
        <TextInput
          id="cp-confirmar"
          name="confirmar"
          type="password"
          autoComplete="new-password"
          required
        />
      </Field>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="h-11">
        Guardar contraseña
      </Button>

      <Link href="/" className="text-center text-sm font-medium text-primary hover:underline">
        Volver a iniciar sesión
      </Link>
    </form>
  )
}