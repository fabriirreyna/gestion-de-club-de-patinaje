'use client'

import { Button } from '@/components/ui/button'
import { CATEGORIAS, PROFESORAS, TIPO_LABEL, type Actividad, type TipoActividad } from '@/lib/data'
import { Field, Modal, SelectInput, TextInput } from './primitives'

const TIPOS: TipoActividad[] = ['clase', 'liga', 'amistoso', 'clinica', 'muestra', 'prueba', 'feriado']

export function CreateActivityDialog({
  open,
  onClose,
  defaultDate,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  defaultDate: string
  onCreate: (a: Actividad) => void
}) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    // TODO: enviar a tu backend
    onCreate({
      id: crypto.randomUUID(),
      titulo: String(fd.get('titulo')),
      tipo: fd.get('tipo') as TipoActividad,
      categoria: fd.get('categoria') as Actividad['categoria'],
      fecha: String(fd.get('fecha')),
      desde: String(fd.get('desde')),
      hasta: String(fd.get('hasta')),
      lugar: String(fd.get('lugar') || '') || undefined,
      profesoraId: String(fd.get('profesoraId')),
    })
    e.currentTarget.reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nueva actividad"
      description="Se agenda en el calendario y la ven las alumnas de la categoría elegida."
    >
      <form id="form-actividad" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Título" htmlFor="act-titulo">
          <TextInput id="act-titulo" name="titulo" required placeholder="Ej: Clínica de giros" />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Tipo" htmlFor="act-tipo">
            <SelectInput id="act-tipo" name="tipo" defaultValue="clase">
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {TIPO_LABEL[t]}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Categoría" htmlFor="act-categoria">
            <SelectInput id="act-categoria" name="categoria" defaultValue="todas">
              <option value="todas">Todas las categorías</option>
              {CATEGORIAS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.edadMin}–{c.edadMax} años)
                </option>
              ))}
            </SelectInput>
          </Field>
        </div>
        <Field label="Profesora a cargo" htmlFor="act-profesora">
          <SelectInput id="act-profesora" name="profesoraId" required defaultValue="">
            <option value="" disabled>
              Elegí una profesora
            </option>
            {PROFESORAS.filter((p) => p.activa).map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} {p.apellido}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Fecha" htmlFor="act-fecha">
          <TextInput id="act-fecha" name="fecha" type="date" required defaultValue={defaultDate} key={defaultDate} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Desde" htmlFor="act-desde">
            <TextInput id="act-desde" name="desde" type="time" required defaultValue="18:00" />
          </Field>
          <Field label="Hasta" htmlFor="act-hasta">
            <TextInput id="act-hasta" name="hasta" type="time" required defaultValue="19:00" />
          </Field>
        </div>
        <Field label="Lugar (opcional)" htmlFor="act-lugar">
          <TextInput id="act-lugar" name="lugar" placeholder="Nuestra pista" />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" size="lg" className="px-4">
            Guardar actividad
          </Button>
        </div>
      </form>
    </Modal>
  )
}
