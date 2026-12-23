'use client'

import { useState } from 'react'
import { CheckCircle2, Clock, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { HOY, MESES, type EstadoPago } from '@/lib/data'
import { PagoPill } from './primitives'

export function FeeCard({ estadoInicial }: { estadoInicial: EstadoPago }) {
  const [estado, setEstado] = useState<EstadoPago>(estadoInicial)
  const [archivo, setArchivo] = useState<string | null>(null)
  const mes = `${MESES[HOY.getMonth()]} ${HOY.getFullYear()}`

  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-primary p-5 text-primary-foreground">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-wide uppercase opacity-80">Cuota de {mes}</p>
          <p className="font-heading text-2xl font-bold">
            {estado === 'pagado' ? 'Al día' : estado === 'revision' ? 'En revisión' : 'Pendiente de pago'}
          </p>
        </div>
        {estado === 'pagado' ? (
          <CheckCircle2 className="size-8 opacity-90" aria-hidden />
        ) : (
          <Clock className="size-8 opacity-90" aria-hidden />
        )}
      </div>

      {estado === 'pagado' && (
        <p className="text-sm leading-relaxed opacity-90">¡Gracias! Tu pago de este mes ya fue aprobado por la profesora.</p>
      )}

      {estado === 'revision' && (
        <p className="text-sm leading-relaxed opacity-90">
          Recibimos tu comprobante{archivo ? ` (${archivo})` : ''}. La profesora lo va a revisar pronto.
        </p>
      )}

      {(estado === 'pendiente' || estado === 'atrasado') && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            // TODO: subir comprobante a tu backend
            setEstado('revision')
          }}
        >
          <label
            htmlFor="comprobante"
            className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-primary-foreground/40 p-4 text-center text-sm hover:bg-primary-foreground/10"
          >
            <Upload className="size-5" aria-hidden />
            {archivo ?? 'Tocá para elegir la foto o PDF del comprobante'}
          </label>
          <input
            id="comprobante"
            name="comprobante"
            type="file"
            required
            accept="image/*,application/pdf"
            className="sr-only"
            onChange={(e) => setArchivo(e.target.files?.[0]?.name ?? null)}
          />
          <Button type="submit" variant="secondary" size="lg">
            Enviar comprobante
          </Button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-primary-foreground/20 pt-3 text-xs">
        <span className="opacity-80">Estado:</span>
        <PagoPill estado={estado} />
        {estado === 'pagado' && (
          <button
            type="button"
            className="ml-auto underline underline-offset-2 opacity-80 hover:opacity-100"
            onClick={() => setEstado('pendiente')}
          >
            Ver cómo se sube un comprobante
          </button>
        )}
      </div>
    </section>
  )
}
