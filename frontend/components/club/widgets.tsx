'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Cake, ChevronDown, Clock, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  ALUMNAS,
  HORARIOS,
  HOY,
  HOY_ISO,
  ACTIVIDADES,
  calcularEdad,
  categoriaNombre,
  type CategoriaId,
} from '@/lib/data'
import { CategoryDot, Panel } from './primitives'

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export function SchedulesWidget({
  profesora,
  categoria,
  title = 'Mis horarios',
}: {
  profesora?: string
  categoria?: CategoriaId
  title?: string
}) {
  const [open, setOpen] = useState(true)
  const hoy = DIAS[HOY.getDay()]
  const horarios = HORARIOS.filter(
    (h) => (!profesora || h.profesora === profesora) && (!categoria || h.categoria === categoria),
  )
  const orden = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
  horarios.sort((a, b) => orden.indexOf(a.dia) - orden.indexOf(b.dia) || a.desde.localeCompare(b.desde))

  return (
    <section className="rounded-2xl border bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 p-4"
      >
        <span className="flex items-center gap-2">
          <Clock className="size-4 text-primary" aria-hidden />
          <h2 className="text-base font-semibold">{title}</h2>
        </span>
        <ChevronDown className={cn('size-4 text-muted-foreground transition', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <ul className="flex flex-col gap-1 px-2 pb-3">
          {horarios.map((h) => {
            const esHoy = h.dia === hoy
            return (
              <li
                key={h.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm',
                  esHoy && 'bg-secondary',
                )}
              >
                <span className="flex items-center gap-2">
                  <CategoryDot categoria={h.categoria} />
                  <span className="font-medium">{categoriaNombre(h.categoria)}</span>
                </span>
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span className={cn(esHoy && 'font-semibold text-primary')}>{esHoy ? 'Hoy' : h.dia}</span>
                  <span className="tabular-nums">
                    {h.desde}–{h.hasta}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export function BirthdaysCard() {
  const mes = HOY.getMonth() + 1
  const cumples = ALUMNAS.filter((a) => Number(a.nacimiento.split('-')[1]) === mes && a.estado !== 'inactiva').sort(
    (a, b) => Number(a.nacimiento.split('-')[2]) - Number(b.nacimiento.split('-')[2]),
  )

  return (
    <Panel
      title={
        <span className="flex items-center gap-2 text-base">
          <Cake className="size-4 text-accent" aria-hidden />
          Cumpleaños del mes
        </span>
      }
    >
      <ul className="flex flex-col gap-2">
        {cumples.map((a) => {
          const dia = Number(a.nacimiento.split('-')[2])
          const pasado = dia < HOY.getDate()
          const esHoy = dia === HOY.getDate()
          return (
            <li key={a.id} className={cn('flex items-center justify-between gap-3 text-sm', pasado && 'opacity-55')}>
              <span className="flex items-center gap-3">
                <span
                  className={cn(
                    'flex size-9 flex-col items-center justify-center rounded-lg bg-muted text-sm leading-none font-bold tabular-nums',
                    esHoy && 'bg-accent text-accent-foreground',
                  )}
                >
                  {dia}
                </span>
                <span className="flex flex-col">
                  <span className="font-medium">
                    {a.nombre} {a.apellido}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Cumple {calcularEdad(a.nacimiento, new Date(HOY.getFullYear(), 11, 31))} · {categoriaNombre(a.categoria)}
                  </span>
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

export function TrialsCard() {
  const pruebas = ACTIVIDADES.filter((a) => a.tipo === 'prueba' && a.fecha >= HOY_ISO)
  const pendientes = ALUMNAS.filter((a) => a.estado === 'pendiente' || a.estado === 'prueba')
  return (
    <Panel
      title={
        <span className="flex items-center gap-2 text-base">
          <UserPlus className="size-4 text-primary" aria-hidden />
          Nuevas inscripciones
        </span>
      }
      action={
        <Link href="/profesora/alumnas" className="text-sm font-medium text-primary hover:underline">
          Ver todas
        </Link>
      }
    >
      <ul className="flex flex-col gap-2">
        {pendientes.map((a) => {
          const prueba = pruebas.find((p) => p.titulo.includes(a.nombre))
          return (
            <li key={a.id} className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 p-3 text-sm">
              <span className="flex flex-col">
                <span className="font-medium">
                  {a.nombre} {a.apellido}
                </span>
                <span className="text-xs text-muted-foreground">
                  {calcularEdad(a.nacimiento)} años · {categoriaNombre(a.categoria)}
                  {prueba ? ` · Prueba ${prueba.fecha.slice(8)}/${prueba.fecha.slice(5, 7)}` : ''}
                </span>
              </span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-xs font-medium',
                  a.tienePatines ? 'bg-success/15 text-success' : 'bg-warning/25 text-warning-foreground',
                )}
              >
                {a.tienePatines ? 'Tiene patines' : 'Prestar patines'}
              </span>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
