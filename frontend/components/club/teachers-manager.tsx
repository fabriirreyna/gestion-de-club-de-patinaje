'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PROFESORAS, type Profesora } from '@/lib/data'
import { Avatar, Field, Modal, Pill, TextInput } from './primitives'

export function TeachersManager() {
  const [profesoras, setProfesoras] = useState<Profesora[]>(PROFESORAS)
  const [creating, setCreating] = useState(false)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    // TODO: POST /api/profesoras (solo rol "duena") → el backend hashea el DNI como contraseña inicial
    setProfesoras((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        nombre: String(fd.get('nombre')),
        apellido: String(fd.get('apellido')),
        email: String(fd.get('email')),
        dni: String(fd.get('dni')),
        esDuena: false,
        activa: true,
      },
    ])
    setCreating(false)
  }

  return (
    <>
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 md:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Equipo docente</h2>
          <Button size="lg" className="px-3" onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            Añadir profesora
          </Button>
        </div>
        <ul className="flex flex-col divide-y">
          {profesoras.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar nombre={p.nombre} apellido={p.apellido} />
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {p.nombre} {p.apellido}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{p.email}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {p.esDuena ? (
                  <Pill className="bg-accent/15 text-accent">Dueña</Pill>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      // TODO: PATCH /api/profesoras/:id { activa }
                      setProfesoras((prev) => prev.map((x) => (x.id === p.id ? { ...x, activa: !x.activa } : x)))
                    }
                  >
                    {p.activa ? 'Desactivar' : 'Reactivar'}
                  </Button>
                )}
                {!p.activa && <Pill className="bg-muted text-muted-foreground">Inactiva</Pill>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Añadir profesora"
        description="Entra con su email y su DNI como contraseña inicial. Después puede cambiarla."
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="prof-nombre">
              <TextInput id="prof-nombre" name="nombre" required autoComplete="off" />
            </Field>
            <Field label="Apellido" htmlFor="prof-apellido">
              <TextInput id="prof-apellido" name="apellido" required autoComplete="off" />
            </Field>
          </div>
          <Field label="Email" htmlFor="prof-email">
            <TextInput id="prof-email" name="email" type="email" required autoComplete="off" />
          </Field>
          <Field label="DNI" htmlFor="prof-dni" hint="Será su contraseña inicial (solo números).">
            <TextInput id="prof-dni" name="dni" required inputMode="numeric" placeholder="12.345.678" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="lg" onClick={() => setCreating(false)}>
              Cancelar
            </Button>
            <Button type="submit" size="lg" className="px-4">
              Crear cuenta
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
