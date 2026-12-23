'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, MapPin, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  ACTIVIDADES,
  CATEGORIAS,
  HORARIOS,
  HOY,
  HOY_ISO,
  MESES,
  TIPO_LABEL,
  categoriaNombre,
  type Actividad,
  type CategoriaId,
} from '@/lib/data'
import { CategoryDot, activityStyle } from './primitives'
import { CreateActivityDialog } from './create-activity-dialog'

const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const DIAS_LARGOS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

function iso(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

type CalendarEntry = Actividad & { recurrente?: boolean }

export function MonthCalendar({
  canCreate = false,
  soloCategoria,
}: {
  canCreate?: boolean
  soloCategoria?: CategoriaId
}) {
  const [cursor, setCursor] = useState({ y: HOY.getFullYear(), m: HOY.getMonth() })
  const [selected, setSelected] = useState(HOY_ISO)
  const [actividades, setActividades] = useState<Actividad[]>(ACTIVIDADES)
  const [filtro, setFiltro] = useState<CategoriaId | 'todas'>(soloCategoria ?? 'todas')
  const [mostrarClases, setMostrarClases] = useState(true)
  const [creating, setCreating] = useState(false)

  const { celdas, porDia } = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1)
    const offset = (first.getDay() + 6) % 7
    const diasMes = new Date(cursor.y, cursor.m + 1, 0).getDate()
    const celdas: (number | null)[] = [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: diasMes }, (_, i) => i + 1),
    ]
    while (celdas.length % 7 !== 0) celdas.push(null)

    const feriados = new Set(actividades.filter((a) => a.tipo === 'feriado').map((a) => a.fecha))
    const porDia = new Map<string, CalendarEntry[]>()
    for (let d = 1; d <= diasMes; d++) {
      const fecha = iso(cursor.y, cursor.m, d)
      const diaNombre = DIAS_LARGOS[new Date(cursor.y, cursor.m, d).getDay()]
      const lista: CalendarEntry[] = []
      if (mostrarClases && !feriados.has(fecha)) {
        HORARIOS.filter((h) => h.dia === diaNombre).forEach((h) =>
          lista.push({
            id: `${h.id}-${fecha}`,
            titulo: `Clase ${categoriaNombre(h.categoria)}`,
            fecha,
            desde: h.desde,
            hasta: h.hasta,
            tipo: 'clase',
            categoria: h.categoria,
            recurrente: true,
          }),
        )
      }
      actividades.filter((a) => a.fecha === fecha).forEach((a) => lista.push(a))
      const filtrada = lista
        .filter((a) => filtro === 'todas' || a.categoria === 'todas' || a.categoria === filtro)
        .sort((a, b) => a.desde.localeCompare(b.desde))
      porDia.set(fecha, filtrada)
    }
    return { celdas, porDia }
  }, [cursor, actividades, filtro, mostrarClases])

  const seleccionadas = porDia.get(selected) ?? []
  const [sy, sm, sd] = selected.split('-').map(Number)
  const selectedDate = new Date(sy, sm - 1, sd)

  function move(delta: number) {
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
      <section aria-label="Calendario mensual" className="flex flex-col gap-4 rounded-2xl border bg-card p-3 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon-lg" onClick={() => move(-1)}>
              <ChevronLeft />
              <span className="sr-only">Mes anterior</span>
            </Button>
            <h2 className="min-w-40 text-center text-xl font-bold tracking-tight md:text-2xl" aria-live="polite">
              {MESES[cursor.m]} <span className="font-normal text-muted-foreground">{cursor.y}</span>
            </h2>
            <Button variant="outline" size="icon-lg" onClick={() => move(1)}>
              <ChevronRight />
              <span className="sr-only">Mes siguiente</span>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!soloCategoria && (
              <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
                {(['todas', ...CATEGORIAS.map((c) => c.id)] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={filtro === id}
                    onClick={() => setFiltro(id)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition',
                      filtro === id && 'bg-card text-foreground shadow-sm',
                    )}
                  >
                    {id !== 'todas' && <CategoryDot categoria={id} />}
                    {categoriaNombre(id)}
                  </button>
                ))}
              </div>
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground">
              <input
                type="checkbox"
                checked={mostrarClases}
                onChange={(e) => setMostrarClases(e.target.checked)}
                className="size-3.5 accent-primary"
              />
              Clases regulares
            </label>
            {canCreate && (
              <Button size="lg" className="px-3" onClick={() => setCreating(true)}>
                <Plus />
                Crear actividad
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border bg-border">
          {DIAS_CORTOS.map((d) => (
            <div key={d} className="bg-muted px-2 py-2 text-center text-xs font-semibold text-muted-foreground uppercase">
              {d}
            </div>
          ))}
          {celdas.map((dia, i) => {
            if (dia === null) return <div key={`e-${i}`} className="min-h-14 bg-muted/40 md:min-h-28" />
            const fecha = iso(cursor.y, cursor.m, dia)
            const items = porDia.get(fecha) ?? []
            const esHoy = fecha === HOY_ISO
            const esSel = fecha === selected
            const destacados = items.filter((a) => !('recurrente' in a && a.recurrente))
            const clases = items.length - destacados.length
            return (
              <button
                key={fecha}
                type="button"
                onClick={() => setSelected(fecha)}
                aria-pressed={esSel}
                aria-label={`${dia} de ${MESES[cursor.m]}, ${items.length} actividades`}
                className={cn(
                  'group flex min-h-14 flex-col items-stretch gap-1 bg-card p-1.5 text-left transition hover:bg-secondary/60 md:min-h-28 md:p-2',
                  esSel && 'bg-secondary ring-2 ring-primary ring-inset',
                )}
              >
                <span
                  className={cn(
                    'flex size-6 items-center justify-center self-start rounded-full text-xs font-semibold md:size-7 md:text-sm',
                    esHoy && 'bg-accent text-accent-foreground',
                  )}
                >
                  {dia}
                </span>
                <span className="hidden flex-col gap-1 md:flex">
                  {destacados.slice(0, 2).map((a) => (
                    <span key={a.id} className={cn('truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium', activityStyle(a.tipo, a.categoria))}>
                      {a.tipo !== 'feriado' && <span className="tabular-nums">{a.desde} </span>}
                      {a.titulo}
                    </span>
                  ))}
                  {destacados.length > 2 && (
                    <span className="px-1.5 text-[11px] text-muted-foreground">+{destacados.length - 2} más</span>
                  )}
                  {clases > 0 && (
                    <span className="px-1.5 text-[11px] text-muted-foreground">
                      {clases} {clases === 1 ? 'clase' : 'clases'}
                    </span>
                  )}
                </span>
                <span className="flex flex-wrap gap-0.5 md:hidden" aria-hidden>
                  {items.slice(0, 4).map((a) => (
                    <span
                      key={a.id}
                      className={cn(
                        'size-1.5 rounded-full',
                        a.tipo === 'feriado'
                          ? 'bg-muted-foreground'
                          : a.tipo === 'prueba'
                            ? 'bg-accent'
                            : a.tipo === 'clase'
                              ? 'bg-primary/50'
                              : 'bg-warning',
                      )}
                    />
                  ))}
                </span>
              </button>
            )
          })}
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground" aria-label="Referencias">
          <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary/30" />Clases</li>
          <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-warning" />Competencias y eventos</li>
          <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-accent" />Clases de prueba</li>
          <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-muted-foreground/50" />Feriados</li>
        </ul>
      </section>

      <aside aria-label="Detalle del día" className="flex flex-col gap-3 rounded-2xl border bg-card p-4 md:p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-lg font-semibold capitalize">
            {DIAS_LARGOS[selectedDate.getDay()]} {sd}
          </h3>
          <span className="text-sm text-muted-foreground">{MESES[sm - 1]}</span>
        </div>
        {seleccionadas.length === 0 ? (
          <p className="rounded-xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
            No hay actividades este día.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {seleccionadas.map((a) => (
              <li key={a.id} className={cn('flex flex-col gap-1 rounded-xl p-3', activityStyle(a.tipo, a.categoria))}>
                <div className="flex items-center justify-between gap-2 text-xs font-medium opacity-80">
                  <span>{TIPO_LABEL[a.tipo]}</span>
                  {a.tipo !== 'feriado' && (
                    <span className="tabular-nums">
                      {a.desde} – {a.hasta}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold">{a.titulo}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs opacity-80">
                  <span className="flex items-center gap-1.5">
                    <CategoryDot categoria={a.categoria} />
                    {categoriaNombre(a.categoria)}
                  </span>
                  {a.lugar && (
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" aria-hidden />
                      {a.lugar}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {canCreate && (
          <Button variant="outline" size="lg" className="mt-auto" onClick={() => setCreating(true)}>
            <Plus />
            Agregar a este día
          </Button>
        )}
      </aside>

      {canCreate && (
        <CreateActivityDialog
          open={creating}
          onClose={() => setCreating(false)}
          defaultDate={selected}
          onCreate={(a) => {
            setActividades((prev) => [...prev, a])
            setSelected(a.fecha)
          }}
        />
      )}
    </div>
  )
}
