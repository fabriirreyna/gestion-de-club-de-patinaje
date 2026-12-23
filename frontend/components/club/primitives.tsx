'use client'

import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CategoriaId, EstadoAlumna, EstadoPago, TipoActividad } from '@/lib/data'
import { ESTADO_ALUMNA_LABEL, ESTADO_PAGO_LABEL } from '@/lib/data'

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground md:p-5',
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-semibold tracking-tight">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-lg rounded-2xl border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-foreground/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b p-5">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description && (
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" aria-hidden />
            <span className="sr-only">Cerrar</span>
          </button>
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t p-4">{footer}</div>}
      </div>
    </dialog>
  )
}

const fieldBase =
  'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 placeholder:text-muted-foreground'

export function Field({
  label,
  hint,
  children,
  htmlFor,
  className,
}: {
  label: string
  hint?: string
  htmlFor: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(fieldBase, props.className)} />
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(fieldBase, 'pr-8', props.className)} />
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(fieldBase, 'h-auto min-h-20 py-2 leading-relaxed', props.className)}
    />
  )
}

export function CheckboxRow({
  id,
  name,
  label,
  description,
  defaultChecked,
}: {
  id: string
  name?: string
  label: string
  description?: string
  defaultChecked?: boolean
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 hover:bg-muted/60"
    >
      <input
        id={id}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-0.5 size-4 accent-primary"
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </span>
    </label>
  )
}

const catColor: Record<CategoriaId | 'todas', string> = {
  iniciacion: 'bg-cat-iniciacion',
  infantil: 'bg-cat-infantil',
  juvenil: 'bg-cat-juvenil',
  todas: 'bg-foreground',
}

export function CategoryDot({ categoria, className }: { categoria: CategoriaId | 'todas'; className?: string }) {
  return <span aria-hidden className={cn('inline-block size-2.5 shrink-0 rounded-full', catColor[categoria], className)} />
}

export function activityStyle(tipo: TipoActividad, categoria: CategoriaId | 'todas') {
  if (tipo === 'feriado') return 'bg-muted text-muted-foreground'
  if (tipo === 'liga' || tipo === 'amistoso' || tipo === 'clinica' || tipo === 'muestra')
    return 'bg-cat-evento/25 text-warning-foreground'
  if (tipo === 'prueba') return 'bg-accent/15 text-foreground ring-1 ring-inset ring-accent/40'
  return categoria === 'todas' ? 'bg-secondary text-secondary-foreground' : 'bg-primary/10 text-primary'
}

export function Pill({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', className)}>
      {children}
    </span>
  )
}

const pagoStyle: Record<EstadoPago, string> = {
  pagado: 'bg-success/15 text-success',
  pendiente: 'bg-warning/25 text-warning-foreground',
  atrasado: 'bg-destructive/12 text-destructive',
  revision: 'bg-primary/10 text-primary',
}

export function PagoPill({ estado, meses }: { estado: EstadoPago; meses?: number }) {
  return (
    <Pill className={pagoStyle[estado]}>
      {ESTADO_PAGO_LABEL[estado]}
      {estado === 'atrasado' && meses ? ` · ${meses} ${meses === 1 ? 'mes' : 'meses'}` : null}
    </Pill>
  )
}

const estadoStyle: Record<EstadoAlumna, string> = {
  activa: 'bg-success/15 text-success',
  pendiente: 'bg-warning/25 text-warning-foreground',
  prueba: 'bg-accent/15 text-accent',
  inactiva: 'bg-muted text-muted-foreground',
}

export function EstadoPill({ estado }: { estado: EstadoAlumna }) {
  return <Pill className={estadoStyle[estado]}>{ESTADO_ALUMNA_LABEL[estado]}</Pill>
}

export function Avatar({ nombre, apellido }: { nombre: string; apellido: string }) {
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
    >
      {nombre[0]}
      {apellido[0]}
    </span>
  )
}
