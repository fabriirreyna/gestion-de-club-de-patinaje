'use client'

import { useState } from 'react'
import { MapPin, Megaphone, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  ACTIVIDADES,
  AVISOS,
  HOY_ISO,
  MESES,
  TIPO_LABEL,
  categoriaNombre,
  type Actividad,
  type Aviso,
  type TipoActividad,
} from '@/lib/data'
import { CategoryDot, Field, Modal, Panel, TextArea, TextInput } from './primitives'
import { CreateActivityDialog } from './create-activity-dialog'

const TABS: { id: TipoActividad | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'liga', label: 'Ligas' },
  { id: 'amistoso', label: 'Amistosos' },
  { id: 'clinica', label: 'Clínicas' },
  { id: 'muestra', label: 'Muestras' },
]

const EVENTOS: TipoActividad[] = ['liga', 'amistoso', 'clinica', 'muestra']

export function EventsBoard() {
  const [eventos, setEventos] = useState<Actividad[]>(ACTIVIDADES.filter((a) => EVENTOS.includes(a.tipo)))
  const [avisos, setAvisos] = useState<Aviso[]>(AVISOS)
  const [tab, setTab] = useState<TipoActividad | 'todos'>('todos')
  const [creating, setCreating] = useState(false)
  const [newAviso, setNewAviso] = useState(false)

  const lista = eventos.filter((e) => tab === 'todos' || e.tipo === tab).sort((a, b) => a.fecha.localeCompare(b.fecha))

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Tipo de evento" className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground',
                  tab === t.id && 'bg-card text-foreground shadow-sm',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <Button size="lg" className="px-3" onClick={() => setCreating(true)}>
            <Plus />
            Crear evento
          </Button>
        </div>

        <ul className="flex flex-col gap-3">
          {lista.map((e) => {
            const [y, m, d] = e.fecha.split('-').map(Number)
            const pasado = e.fecha < HOY_ISO
            return (
              <li
                key={e.id}
                className={cn('flex items-stretch gap-4 rounded-2xl border bg-card p-3 md:p-4', pasado && 'opacity-60')}
              >
                <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-cat-evento/25 py-2 text-warning-foreground">
                  <span className="font-heading text-2xl leading-none font-bold tabular-nums">{d}</span>
                  <span className="text-xs font-medium uppercase">{MESES[m - 1].slice(0, 3)}</span>
                  <span className="sr-only">{y}</span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                  <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {TIPO_LABEL[e.tipo]}
                    {pasado && ' · Finalizado'}
                  </span>
                  <p className="font-semibold text-pretty">{e.titulo}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <span className="tabular-nums">
                      {e.desde} – {e.hasta}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CategoryDot categoria={e.categoria} />
                      {categoriaNombre(e.categoria)}
                    </span>
                    {e.lugar && (
                      <span className="flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden />
                        {e.lugar}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
          {lista.length === 0 && (
            <li className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No hay eventos de este tipo todavía.
            </li>
          )}
        </ul>
      </div>

      <Panel
        title={
          <span className="flex items-center gap-2 text-base">
            <Megaphone className="size-4 text-accent" aria-hidden />
            Avisos para alumnas
          </span>
        }
        action={
          <Button size="sm" variant="outline" onClick={() => setNewAviso(true)}>
            <Plus />
            Publicar
          </Button>
        }
      >
        <ul className="flex flex-col gap-3">
          {avisos.map((a) => (
            <li key={a.id} className="flex flex-col gap-1 rounded-xl bg-muted/60 p-3">
              <span className="text-xs text-muted-foreground tabular-nums">{a.fecha.split('-').reverse().join('/')}</span>
              <p className="text-sm font-semibold">{a.titulo}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{a.detalle}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <CreateActivityDialog
        open={creating}
        onClose={() => setCreating(false)}
        defaultDate={HOY_ISO}
        onCreate={(a) => setEventos((prev) => [...prev, a])}
      />

      <Modal open={newAviso} onClose={() => setNewAviso(false)} title="Publicar aviso" description="Lo ven todas las alumnas en su panel.">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            // TODO: guardar aviso en tu backend
            setAvisos((prev) => [
              { id: crypto.randomUUID(), titulo: String(fd.get('titulo')), detalle: String(fd.get('detalle')), fecha: HOY_ISO },
              ...prev,
            ])
            e.currentTarget.reset()
            setNewAviso(false)
          }}
        >
          <Field label="Título" htmlFor="aviso-titulo">
            <TextInput id="aviso-titulo" name="titulo" required placeholder="Ej: Feriado del lunes" />
          </Field>
          <Field label="Detalle" htmlFor="aviso-detalle">
            <TextArea id="aviso-detalle" name="detalle" required />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="lg" onClick={() => setNewAviso(false)}>
              Cancelar
            </Button>
            <Button type="submit" size="lg" className="px-4">
              Publicar aviso
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
