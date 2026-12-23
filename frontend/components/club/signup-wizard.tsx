'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, CalendarCheck, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { HORARIOS, calcularEdad, categoriaPorEdad } from '@/lib/data'
import { CategoryDot, Field, TextInput } from './primitives'
import { StudentFields } from './student-fields'

const PASOS = ['Clase de prueba', 'Datos de la alumna', 'Cuenta']

export function SignupWizard() {
  const [paso, setPaso] = useState(0)
  const [nacimiento, setNacimiento] = useState('')
  const [horarioId, setHorarioId] = useState<string | null>(null)
  const [listo, setListo] = useState(false)

  const edad = nacimiento ? calcularEdad(nacimiento) : null
  const categoria = edad !== null ? categoriaPorEdad(edad) : undefined
  const horarios = categoria ? HORARIOS.filter((h) => h.categoria === categoria.id) : []
  const horario = HORARIOS.find((h) => h.id === horarioId)

  if (listo) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success text-success-foreground">
          <Check className="size-7" aria-hidden />
        </span>
        <h2 className="text-xl font-bold">¡Listo! Te esperamos en la pista</h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Tu clase de prueba quedó agendada para el <strong className="text-foreground">{horario?.dia} a las {horario?.desde}</strong>{' '}
          ({categoria?.nombre}). Después de la clase, la profesora activa tu cuenta.
        </p>
        <Button size="lg" className="px-4" render={<Link href="/alumna" />}>
          Ir a mi panel
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="flex items-center gap-2" aria-label="Pasos">
        {PASOS.map((p, i) => (
          <li key={p} className="flex flex-1 flex-col gap-1.5" aria-current={i === paso ? 'step' : undefined}>
            <span className={cn('h-1.5 rounded-full bg-muted', i <= paso && 'bg-primary')} />
            <span className={cn('text-xs text-muted-foreground', i === paso && 'font-semibold text-foreground')}>{p}</span>
          </li>
        ))}
      </ol>

      <form
        className="flex flex-col gap-6 rounded-2xl border bg-card p-5 md:p-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (paso < 2) setPaso(paso + 1)
          else {
            // TODO: crear cuenta en estado "Clase de prueba" en tu backend
            setListo(true)
          }
        }}
      >
        <div className={cn('flex flex-col gap-5', paso !== 0 && 'hidden')}>
          <Field label="Fecha de nacimiento de la alumna" htmlFor="wiz-nac" hint="Con esto calculamos su categoría automáticamente.">
            <TextInput
              id="wiz-nac"
              type="date"
              required={paso === 0}
              value={nacimiento}
              onChange={(e) => {
                setNacimiento(e.target.value)
                setHorarioId(null)
              }}
            />
          </Field>

          {edad !== null && !categoria && (
            <p className="rounded-lg bg-warning/20 p-3 text-sm text-warning-foreground">
              Por ahora no tenemos un grupo para {edad} años. Escribinos y vemos cómo sumarte.
            </p>
          )}

          {categoria && (
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-sm">
                <span className="text-muted-foreground">{edad} años → categoría </span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CategoryDot categoria={categoria.id} />
                  {categoria.nombre}
                </span>
                <span className="block pt-2 font-medium">Elegí el día de tu clase de prueba</span>
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {horarios.map((h) => (
                  <label
                    key={h.id}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition hover:border-primary/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/30',
                      horarioId === h.id && 'border-primary bg-secondary',
                    )}
                  >
                    <input
                      type="radio"
                      name="horario"
                      value={h.id}
                      required={paso === 0}
                      checked={horarioId === h.id}
                      onChange={() => setHorarioId(h.id)}
                      className="sr-only"
                    />
                    <span className="flex flex-col">
                      <span className="font-medium">{h.dia}</span>
                      <span className="text-xs text-muted-foreground">Prof. {h.profesora}</span>
                    </span>
                    <span className="font-heading text-lg font-bold tabular-nums">{h.desde}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div className={cn('flex flex-col gap-6', paso !== 1 && 'hidden')}>
          <StudentFields prefix="wiz" showCategoria={false} />
        </div>

        <div className={cn('flex flex-col gap-4', paso !== 2 && 'hidden')}>
          {horario && (
            <p className="flex items-center gap-2 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
              <CalendarCheck className="size-4 shrink-0" aria-hidden />
              Clase de prueba: {horario.dia} {horario.desde}–{horario.hasta} · {categoria?.nombre}
            </p>
          )}
          <Field label="Email (de la alumna o de su mamá/papá)" htmlFor="wiz-email">
            <TextInput id="wiz-email" name="email" type="email" required={paso === 2} autoComplete="email" />
          </Field>
          <Field label="Contraseña" htmlFor="wiz-pass" hint="Mínimo 8 caracteres">
            <TextInput id="wiz-pass" name="password" type="password" minLength={8} required={paso === 2} autoComplete="new-password" />
          </Field>
        </div>

        <div className="flex items-center justify-between gap-2 border-t pt-5">
          {paso > 0 ? (
            <Button type="button" variant="ghost" size="lg" onClick={() => setPaso(paso - 1)}>
              <ArrowLeft />
              Atrás
            </Button>
          ) : (
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              Ya tengo cuenta
            </Link>
          )}
          <Button type="submit" size="lg" className="px-5" disabled={paso === 0 && !categoria}>
            {paso < 2 ? 'Continuar' : 'Crear cuenta y agendar'}
          </Button>
        </div>
      </form>
    </div>
  )
}
