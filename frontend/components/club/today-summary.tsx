import Link from 'next/link'
import { AlertTriangle, ArrowRight, HeartPulse } from 'lucide-react'
import { ALUMNAS, HORARIOS, HOY, HOY_ISO, categoriaNombre } from '@/lib/data'
import { CategoryDot } from './primitives'

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export function TodaySummary() {
  const clasesHoy = HORARIOS.filter((h) => h.dia === DIAS[HOY.getDay()])
  const atrasadas = ALUMNAS.filter((a) => a.pago === 'atrasado' || a.pago === 'pendiente').filter(
    (a) => a.estado === 'activa',
  )
  const aptosVencidos = ALUMNAS.filter((a) => a.estado === 'activa' && a.aptoFisicoVence < '2027-01-01')

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
      <div className="flex flex-col gap-3 rounded-2xl bg-primary p-4 text-primary-foreground md:p-5">
        <p className="text-xs font-semibold tracking-wide uppercase opacity-80">Clases de hoy</p>
        <ul className="flex flex-col gap-2">
          {clasesHoy.map((h) => (
            <li key={h.id} className="flex items-center justify-between gap-3">
              <span className="flex items-baseline gap-3">
                <span className="font-heading text-2xl font-bold tabular-nums">{h.desde}</span>
                <span className="text-sm opacity-90">
                  {categoriaNombre(h.categoria)} · Prof. {h.profesora}
                </span>
              </span>
              <Link
                href="/profesora/asistencia"
                className="flex items-center gap-1 rounded-lg bg-primary-foreground/15 px-2.5 py-1.5 text-xs font-medium hover:bg-primary-foreground/25"
              >
                Tomar asistencia
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href="/profesora/pagos"
        className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-4 transition hover:border-destructive/40 md:p-5"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <AlertTriangle className="size-4 text-destructive" aria-hidden />
          Cuotas sin pagar
        </span>
        <span className="flex flex-col gap-1">
          {atrasadas.slice(0, 3).map((a) => (
            <span key={a.id} className="flex items-center gap-2 text-sm text-muted-foreground">
              <CategoryDot categoria={a.categoria} />
              {a.nombre} {a.apellido}
            </span>
          ))}
        </span>
        <span className="text-xs font-medium text-primary">Ver control de pagos</span>
      </Link>

      <Link
        href="/profesora/alumnas"
        className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-4 transition hover:border-warning md:p-5"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <HeartPulse className="size-4 text-accent" aria-hidden />
          Apto físico por vencer
        </span>
        <span className="flex flex-col gap-1">
          {aptosVencidos.map((a) => (
            <span key={a.id} className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>
                {a.nombre} {a.apellido}
              </span>
              <span className="text-xs tabular-nums">
                {a.aptoFisicoVence < HOY_ISO ? 'Vencido' : a.aptoFisicoVence.split('-').reverse().join('/')}
              </span>
            </span>
          ))}
        </span>
        <span className="text-xs font-medium text-primary">Ver fichas de alumnas</span>
      </Link>
    </div>
  )
}
