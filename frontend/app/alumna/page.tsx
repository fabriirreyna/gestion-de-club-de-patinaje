import { Megaphone } from 'lucide-react'
import { PageHeading } from '@/components/club/app-shell'
import { AlumnaShell } from '@/components/club/shells'
import { FeeCard } from '@/components/club/fee-card'
import { MonthCalendar } from '@/components/club/month-calendar'
import { Panel } from '@/components/club/primitives'
import { SchedulesWidget } from '@/components/club/widgets'
import { ALUMNAS, AVISOS } from '@/lib/data'

export default function AlumnaPage() {
  const alumna = ALUMNAS[0]
  return (
    <AlumnaShell>
      <PageHeading title={`¡Hola, ${alumna.nombre}!`} description="Tu cuota, tus horarios y las novedades del club." />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        <FeeCard estadoInicial={alumna.pago} />
        <SchedulesWidget categoria={alumna.categoria} title="Mi horario" />
        <Panel
          title={
            <span className="flex items-center gap-2 text-base">
              <Megaphone className="size-4 text-accent" aria-hidden />
              Avisos
            </span>
          }
        >
          <ul className="flex flex-col gap-3">
            {[...AVISOS]
              .sort((a, b) => b.fecha.localeCompare(a.fecha))
              .map((a) => (
                <li key={a.id} className="flex flex-col gap-1 border-b pb-3 last:border-0 last:pb-0">
                  <span className="text-xs text-muted-foreground tabular-nums">{a.fecha.split('-').reverse().join('/')}</span>
                  <p className="text-sm font-semibold">{a.titulo}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{a.detalle}</p>
                </li>
              ))}
          </ul>
        </Panel>
      </div>
      <MonthCalendar soloCategoria={alumna.categoria} />
    </AlumnaShell>
  )
}
