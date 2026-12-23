'use client'

import { useMemo, useState } from 'react'
import { Camera, CameraOff, Check, Phone, Plus, Search, Utensils } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  ALUMNAS,
  CATEGORIAS,
  HOY_ISO,
  calcularEdad,
  categoriaNombre,
  type Alumna,
  type CategoriaId,
  type EstadoAlumna,
} from '@/lib/data'
import { Avatar, CategoryDot, EstadoPill, Modal, PagoPill, SelectInput } from './primitives'
import { StudentFields } from './student-fields'

const FILTROS: { id: EstadoAlumna | 'todas'; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'activa', label: 'Activas' },
  { id: 'pendiente', label: 'Pendientes' },
  { id: 'prueba', label: 'Clase de prueba' },
  { id: 'inactiva', label: 'Inactivas' },
]

export function StudentsManager() {
  const [alumnas, setAlumnas] = useState<Alumna[]>(ALUMNAS)
  const [q, setQ] = useState('')
  const [estado, setEstado] = useState<EstadoAlumna | 'todas'>('todas')
  const [categoria, setCategoria] = useState<CategoriaId | 'todas'>('todas')
  const [creating, setCreating] = useState(false)
  const [viewing, setViewing] = useState<Alumna | null>(null)

  const lista = useMemo(
    () =>
      alumnas.filter(
        (a) =>
          (estado === 'todas' || a.estado === estado) &&
          (categoria === 'todas' || a.categoria === categoria) &&
          `${a.nombre} ${a.apellido} ${a.dni}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [alumnas, q, estado, categoria],
  )

  function aprobar(id: string) {
    // TODO: actualizar estado en tu backend
    setAlumnas((prev) => prev.map((a) => (a.id === id ? { ...a, estado: 'activa' } : a)))
  }

  return (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-3 md:flex-row md:items-center md:justify-between md:p-4">
        <div className="relative flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <label htmlFor="buscar" className="sr-only">
            Buscar alumna
          </label>
          <input
            id="buscar"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre o DNI"
            className="h-10 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={estado === f.id}
                onClick={() => setEstado(f.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground',
                  estado === f.id && 'bg-card text-foreground shadow-sm',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label htmlFor="filtro-cat" className="sr-only">
            Categoría
          </label>
          <SelectInput
            id="filtro-cat"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as CategoriaId | 'todas')}
            className="h-9 w-auto"
          >
            <option value="todas">Todas las categorías</option>
            {CATEGORIAS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </SelectInput>
          <Button size="lg" className="px-3" onClick={() => setCreating(true)}>
            <Plus />
            Nueva alumna
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <table className="hidden w-full text-sm md:table">
          <thead className="bg-muted text-left text-xs text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Alumna</th>
              <th scope="col" className="px-4 py-3 font-semibold">Categoría</th>
              <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
              <th scope="col" className="px-4 py-3 font-semibold">Cuota</th>
              <th scope="col" className="px-4 py-3 font-semibold">Apto físico</th>
              <th scope="col" className="px-4 py-3 font-semibold">Info</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lista.map((a) => (
              <tr key={a.id} className="hover:bg-muted/40">
                <td className="px-4 py-3">
                  <button type="button" onClick={() => setViewing(a)} className="flex items-center gap-3 text-left">
                    <Avatar nombre={a.nombre} apellido={a.apellido} />
                    <span className="flex flex-col">
                      <span className="font-medium hover:text-primary">
                        {a.nombre} {a.apellido}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {calcularEdad(a.nacimiento)} años · DNI {a.dni}
                      </span>
                    </span>
                  </button>
                </td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2">
                    <CategoryDot categoria={a.categoria} />
                    {categoriaNombre(a.categoria)}
                  </span>
                </td>
                <td className="px-4 py-3"><EstadoPill estado={a.estado} /></td>
                <td className="px-4 py-3"><PagoPill estado={a.pago} meses={a.mesesAdeudados} /></td>
                <td className={cn('px-4 py-3 tabular-nums', a.aptoFisicoVence < HOY_ISO && 'font-medium text-destructive')}>
                  {a.aptoFisicoVence < HOY_ISO ? 'Vencido' : a.aptoFisicoVence.split('-').reverse().join('/')}
                </td>
                <td className="px-4 py-3">
                  <StudentFlags a={a} />
                </td>
                <td className="px-4 py-3 text-right">
                  {a.estado === 'pendiente' || a.estado === 'prueba' ? (
                    <Button size="sm" onClick={() => aprobar(a.id)}>
                      <Check />
                      Dar de alta
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setViewing(a)}>
                      Ver ficha
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="divide-y md:hidden">
          {lista.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 p-4">
              <button type="button" onClick={() => setViewing(a)} className="flex items-center gap-3 text-left">
                <Avatar nombre={a.nombre} apellido={a.apellido} />
                <span className="flex flex-1 flex-col">
                  <span className="font-medium">
                    {a.nombre} {a.apellido}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CategoryDot categoria={a.categoria} />
                    {categoriaNombre(a.categoria)} · {calcularEdad(a.nacimiento)} años
                  </span>
                </span>
                <StudentFlags a={a} />
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <EstadoPill estado={a.estado} />
                <PagoPill estado={a.pago} meses={a.mesesAdeudados} />
                {(a.estado === 'pendiente' || a.estado === 'prueba') && (
                  <Button size="sm" className="ml-auto" onClick={() => aprobar(a.id)}>
                    <Check />
                    Dar de alta
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>

        {lista.length === 0 && (
          <p className="p-8 text-center text-sm text-muted-foreground">No se encontraron alumnas con esos filtros.</p>
        )}
      </div>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Crear alumna manualmente"
        description="Se le crea una cuenta: entra con su email y su DNI como contraseña inicial."
      >
        <form
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault()
            // TODO: POST /api/alumnas → el backend hashea el DNI como contraseña inicial
            setCreating(false)
          }}
        >
          <StudentFields prefix="nueva" showEstado showAcceso />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="lg" onClick={() => setCreating(false)}>
              Cancelar
            </Button>
            <Button type="submit" size="lg" className="px-4">
              Guardar alumna
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={viewing !== null}
        onClose={() => setViewing(null)}
        title={viewing ? `${viewing.nombre} ${viewing.apellido}` : ''}
        description={viewing ? `${calcularEdad(viewing.nacimiento)} años · ${categoriaNombre(viewing.categoria)}` : undefined}
      >
        {viewing && (
          <form
            key={viewing.id}
            className="flex flex-col gap-6"
            onSubmit={(e) => {
              e.preventDefault()
              // TODO: guardar cambios en tu backend
              setViewing(null)
            }}
          >
            <a
              href={`tel:${viewing.contactoUrgencia.telefono.replace(/\s|-/g, '')}`}
              className="flex items-center justify-between gap-3 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
            >
              <span className="flex flex-col">
                <span className="text-xs font-semibold uppercase">Urgencias</span>
                <span className="font-medium">{viewing.contactoUrgencia.nombre}</span>
              </span>
              <span className="flex items-center gap-2 font-semibold tabular-nums">
                <Phone className="size-4" aria-hidden />
                {viewing.contactoUrgencia.telefono}
              </span>
            </a>
            <StudentFields prefix={`edit-${viewing.id}`} alumna={viewing} showEstado showAcceso />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="lg" onClick={() => setViewing(null)}>
                Cerrar
              </Button>
              <Button type="submit" size="lg" className="px-4">
                Guardar cambios
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}

function StudentFlags({ a }: { a: Alumna }) {
  return (
    <span className="flex items-center gap-1.5 text-muted-foreground">
      {a.autorizaFotos ? (
        <Camera className="size-4" aria-label="Autoriza fotos" />
      ) : (
        <CameraOff className="size-4 text-destructive" aria-label="No autoriza fotos" />
      )}
      {a.restriccionAlimentaria && (
        <span title={a.restriccionAlimentaria}>
          <Utensils className="size-4 text-warning-foreground" aria-label={`Restricción: ${a.restriccionAlimentaria}`} />
        </span>
      )}
    </span>
  )
}
