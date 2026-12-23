'use client'

import { useState } from 'react'
import { BellRing, Check, FileText, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ALUMNAS, MESES, HOY, categoriaNombre, type Alumna, type EstadoPago } from '@/lib/data'
import { Avatar, CategoryDot, Modal, PagoPill } from './primitives'

const COLUMNAS: { id: EstadoPago; label: string }[] = [
  { id: 'atrasado', label: 'Atrasadas' },
  { id: 'pendiente', label: 'Pendientes' },
  { id: 'revision', label: 'Comprobante a revisar' },
  { id: 'pagado', label: 'Pagadas' },
]

export function PaymentsBoard() {
  const [alumnas, setAlumnas] = useState<Alumna[]>(ALUMNAS.filter((a) => a.estado === 'activa'))
  const [filtro, setFiltro] = useState<EstadoPago | 'todas'>('todas')
  const [comprobante, setComprobante] = useState<Alumna | null>(null)
  const [avisadas, setAvisadas] = useState<Set<string>>(new Set())

  function setPago(id: string, pago: EstadoPago) {
    // TODO: actualizar pago en tu backend
    setAlumnas((prev) => prev.map((a) => (a.id === id ? { ...a, pago, mesesAdeudados: pago === 'pagado' ? 0 : a.mesesAdeudados } : a)))
  }

  const conteo = (e: EstadoPago) => alumnas.filter((a) => a.pago === e).length
  const lista = alumnas
    .filter((a) => filtro === 'todas' || a.pago === filtro)
    .sort((a, b) => COLUMNAS.findIndex((c) => c.id === a.pago) - COLUMNAS.findIndex((c) => c.id === b.pago))

  return (
    <>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {COLUMNAS.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filtro === c.id}
            onClick={() => setFiltro(filtro === c.id ? 'todas' : c.id)}
            className={cn(
              'flex flex-col items-start gap-1 rounded-2xl border bg-card p-4 text-left transition hover:border-primary/40',
              filtro === c.id && 'border-primary ring-2 ring-primary/20',
            )}
          >
            <span className="font-heading text-3xl font-bold tabular-nums">{conteo(c.id)}</span>
            <span className="text-sm text-muted-foreground">{c.label}</span>
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex items-center justify-between gap-3 border-b p-4">
          <h2 className="text-base font-semibold">
            Cuota de {MESES[HOY.getMonth()]} {HOY.getFullYear()}
          </h2>
          {filtro !== 'todas' && (
            <button type="button" onClick={() => setFiltro('todas')} className="text-sm font-medium text-primary hover:underline">
              Ver todas
            </button>
          )}
        </div>
        <ul className="divide-y">
          {lista.map((a) => {
            const debe = a.pago === 'atrasado' || a.pago === 'pendiente'
            const mensaje = encodeURIComponent(
              `Hola! Te recordamos que la cuota de ${MESES[HOY.getMonth()]} de ${a.nombre} está pendiente. Podés subir el comprobante desde la web del club. ¡Gracias!`,
            )
            return (
              <li key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-3">
                  <Avatar nombre={a.nombre} apellido={a.apellido} />
                  <span className="flex flex-col">
                    <span className="font-medium">
                      {a.nombre} {a.apellido}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CategoryDot categoria={a.categoria} />
                      {categoriaNombre(a.categoria)} · {a.contactoUrgencia.nombre}
                    </span>
                  </span>
                </span>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <PagoPill estado={a.pago} meses={a.mesesAdeudados} />
                  {a.pago === 'revision' && (
                    <Button size="sm" variant="outline" onClick={() => setComprobante(a)}>
                      <FileText />
                      Ver comprobante
                    </Button>
                  )}
                  {debe && (
                    <>
                      <a
                        href={`https://wa.me/549${a.contactoUrgencia.telefono.replace(/\D/g, '')}?text=${mensaje}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setAvisadas((s) => new Set(s).add(a.id))}
                        className={cn(
                          'inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-[0.8rem] font-medium transition hover:bg-muted',
                          avisadas.has(a.id) && 'border-success/40 text-success',
                        )}
                      >
                        <BellRing className="size-3.5" aria-hidden />
                        {avisadas.has(a.id) ? 'Avisada' : 'Avisar'}
                      </a>
                      <Button size="sm" onClick={() => setPago(a.id, 'pagado')}>
                        <Check />
                        Marcar pagado
                      </Button>
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <Modal
        open={comprobante !== null}
        onClose={() => setComprobante(null)}
        title="Comprobante de pago"
        description={comprobante ? `${comprobante.nombre} ${comprobante.apellido} · ${MESES[HOY.getMonth()]}` : undefined}
      >
        <div className="flex aspect-[3/4] max-h-80 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted text-muted-foreground">
          <FileText className="size-8" aria-hidden />
          <span className="text-sm">Vista previa del comprobante</span>
          <span className="text-xs">transferencia_diciembre.jpg</span>
        </div>
        <div className="flex justify-end gap-2">
          <Button
            variant="destructive"
            size="lg"
            onClick={() => {
              if (comprobante) setPago(comprobante.id, 'pendiente')
              setComprobante(null)
            }}
          >
            <X />
            Rechazar
          </Button>
          <Button
            size="lg"
            className="px-4"
            onClick={() => {
              if (comprobante) setPago(comprobante.id, 'pagado')
              setComprobante(null)
            }}
          >
            <Check />
            Aprobar pago
          </Button>
        </div>
      </Modal>
    </>
  )
}
