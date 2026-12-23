'use client'

import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ALUMNAS, HORARIOS, HOY, categoriaNombre } from '@/lib/data'
import { Avatar, CategoryDot, Pill } from './primitives'

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
type Marca = 'presente' | 'ausente' | undefined

export function AttendanceSheet() {
  const clasesHoy = HORARIOS.filter((h) => h.dia === DIAS[HOY.getDay()])
  const [claseId, setClaseId] = useState(clasesHoy[0]?.id)
  const [marcas, setMarcas] = useState<Record<string, Marca>>({})
  const [guardado, setGuardado] = useState(false)

  const clase = clasesHoy.find((c) => c.id === claseId)
  const alumnas = ALUMNAS.filter(
    (a) => clase && a.categoria === clase.categoria && (a.estado === 'activa' || a.estado === 'prueba'),
  )
  const presentes = alumnas.filter((a) => marcas[`${claseId}-${a.id}`] === 'presente').length
  const marcadas = alumnas.filter((a) => marcas[`${claseId}-${a.id}`]).length

  function marcar(alumnaId: string, m: Marca) {
    setGuardado(false)
    setMarcas((prev) => ({ ...prev, [`${claseId}-${alumnaId}`]: m }))
  }

  function todasPresentes() {
    setGuardado(false)
    setMarcas((prev) => {
      const next = { ...prev }
      alumnas.forEach((a) => (next[`${claseId}-${a.id}`] = 'presente'))
      return next
    })
  }

  if (!clase) {
    return <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">Hoy no hay clases.</p>
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Clases de hoy" className="flex flex-wrap gap-2">
        {clasesHoy.map((c) => (
          <button
            key={c.id}
            role="tab"
            type="button"
            aria-selected={c.id === claseId}
            onClick={() => setClaseId(c.id)}
            className={cn(
              'flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left transition hover:border-primary/40',
              c.id === claseId && 'border-primary bg-secondary',
            )}
          >
            <span className="font-heading text-xl font-bold tabular-nums">{c.desde}</span>
            <span className="flex flex-col text-sm">
              <span className="flex items-center gap-1.5 font-medium">
                <CategoryDot categoria={c.categoria} />
                {categoriaNombre(c.categoria)}
              </span>
              <span className="text-xs text-muted-foreground">Prof. {c.profesora}</span>
            </span>
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <p className="text-sm">
            <span className="font-heading text-2xl font-bold tabular-nums">{presentes}</span>
            <span className="text-muted-foreground"> / {alumnas.length} presentes</span>
          </p>
          <Button variant="outline" size="lg" onClick={todasPresentes}>
            <Check />
            Marcar todas presentes
          </Button>
        </div>
        <ul className="divide-y">
          {alumnas.map((a) => {
            const m = marcas[`${claseId}-${a.id}`]
            return (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <span className="flex items-center gap-3">
                  <Avatar nombre={a.nombre} apellido={a.apellido} />
                  <span className="flex flex-col gap-1">
                    <span className="font-medium">
                      {a.nombre} {a.apellido}
                    </span>
                    <span className="flex flex-wrap gap-1">
                      {a.estado === 'prueba' && <Pill className="bg-accent/15 text-accent">Clase de prueba</Pill>}
                      {!a.tienePatines && <Pill className="bg-warning/25 text-warning-foreground">Prestar patines</Pill>}
                      {a.restriccionAlimentaria && <Pill className="bg-muted text-muted-foreground">{a.restriccionAlimentaria}</Pill>}
                    </span>
                  </span>
                </span>
                <div role="group" aria-label={`Asistencia de ${a.nombre}`} className="flex gap-2">
                  <button
                    type="button"
                    aria-pressed={m === 'presente'}
                    onClick={() => marcar(a.id, m === 'presente' ? undefined : 'presente')}
                    className={cn(
                      'flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition',
                      m === 'presente' ? 'border-success bg-success text-success-foreground' : 'hover:bg-muted',
                    )}
                  >
                    <Check className="size-4" aria-hidden />
                    Presente
                  </button>
                  <button
                    type="button"
                    aria-pressed={m === 'ausente'}
                    onClick={() => marcar(a.id, m === 'ausente' ? undefined : 'ausente')}
                    className={cn(
                      'flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition',
                      m === 'ausente' ? 'border-destructive bg-destructive text-destructive-foreground' : 'hover:bg-muted',
                    )}
                  >
                    <X className="size-4" aria-hidden />
                    Ausente
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/50 p-4">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {guardado ? 'Asistencia guardada.' : `${alumnas.length - marcadas} sin marcar`}
          </p>
          <Button
            size="lg"
            className="px-4"
            onClick={() => {
              // TODO: guardar asistencia en tu backend
              setGuardado(true)
            }}
          >
            Guardar asistencia
          </Button>
        </div>
      </section>
    </div>
  )
}
