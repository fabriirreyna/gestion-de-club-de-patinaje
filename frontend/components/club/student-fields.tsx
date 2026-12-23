'use client'

import { CATEGORIAS, type Alumna } from '@/lib/data'
import { CheckboxRow, Field, SelectInput, TextArea, TextInput } from './primitives'

export function StudentFields({
  prefix,
  alumna,
  showCategoria = true,
  showEstado = false,
  showAcceso = false,
  onNacimientoChange,
}: {
  prefix: string
  alumna?: Alumna
  showCategoria?: boolean
  showEstado?: boolean
  showAcceso?: boolean
  onNacimientoChange?: (v: string) => void
}) {
  const id = (n: string) => `${prefix}-${n}`
  return (
    <>
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Datos personales</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nombre" htmlFor={id('nombre')}>
            <TextInput id={id('nombre')} name="nombre" required defaultValue={alumna?.nombre} autoComplete="given-name" />
          </Field>
          <Field label="Apellido" htmlFor={id('apellido')}>
            <TextInput id={id('apellido')} name="apellido" required defaultValue={alumna?.apellido} autoComplete="family-name" />
          </Field>
          <Field label="Fecha de nacimiento" htmlFor={id('nacimiento')}>
            <TextInput
              id={id('nacimiento')}
              name="nacimiento"
              type="date"
              required
              defaultValue={alumna?.nacimiento}
              onChange={(e) => onNacimientoChange?.(e.target.value)}
            />
          </Field>
          <Field
            label="DNI"
            htmlFor={id('dni')}
            hint={showAcceso ? 'Será su contraseña inicial (solo números).' : undefined}
          >
            <TextInput id={id('dni')} name="dni" required inputMode="numeric" placeholder="12.345.678" defaultValue={alumna?.dni} />
          </Field>
          {showAcceso && (
            <Field label="Email" htmlFor={id('email')} hint="Con este email entra a la página.">
              <TextInput
                id={id('email')}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="familia@mail.com"
                defaultValue={alumna?.email}
              />
            </Field>
          )}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Contacto de urgencia</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nombre y parentesco" htmlFor={id('contacto')}>
            <TextInput id={id('contacto')} name="contactoNombre" required placeholder="Laura (mamá)" defaultValue={alumna?.contactoUrgencia.nombre} />
          </Field>
          <Field label="Teléfono" htmlFor={id('telefono')}>
            <TextInput id={id('telefono')} name="contactoTelefono" type="tel" required placeholder="11 5555-0000" defaultValue={alumna?.contactoUrgencia.telefono} autoComplete="tel" />
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Salud</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Apto físico vence" htmlFor={id('apto')} hint="Control médico anual">
            <TextInput id={id('apto')} name="aptoFisicoVence" type="date" defaultValue={alumna?.aptoFisicoVence} />
          </Field>
          <Field label="Archivo del apto físico" htmlFor={id('apto-file')} hint="PDF o foto">
            <TextInput id={id('apto-file')} name="aptoFisicoArchivo" type="file" accept="image/*,application/pdf" className="pt-2 text-xs file:mr-2 file:rounded-md file:border-0 file:bg-secondary file:px-2 file:py-1 file:text-secondary-foreground" />
          </Field>
        </div>
        <Field label="Restricción alimentaria" htmlFor={id('restriccion')}>
          <TextArea id={id('restriccion')} name="restriccion" placeholder="Celiaquía, alergias, etc. Dejar vacío si no tiene." defaultValue={alumna?.restriccionAlimentaria ?? ''} />
        </Field>
      </fieldset>

      {(showCategoria || showEstado) && (
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Club</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {showCategoria && (
              <Field label="Categoría" htmlFor={id('categoria')}>
                <SelectInput id={id('categoria')} name="categoria" defaultValue={alumna?.categoria ?? 'infantil'}>
                  {CATEGORIAS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.edadMin}–{c.edadMax} años)
                    </option>
                  ))}
                </SelectInput>
              </Field>
            )}
            {showEstado && (
              <Field label="Estado" htmlFor={id('estado')}>
                <SelectInput id={id('estado')} name="estado" defaultValue={alumna?.estado ?? 'activa'}>
                  <option value="activa">Activa</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="prueba">Clase de prueba</option>
                  <option value="inactiva">Inactiva</option>
                </SelectInput>
              </Field>
            )}
          </div>
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Autorizaciones</legend>
        <CheckboxRow
          id={id('fotos')}
          name="autorizaFotos"
          label="Autorizo fotos para redes sociales"
          description="Se pueden publicar fotos de la alumna en las redes del club."
          defaultChecked={alumna?.autorizaFotos}
        />
        <CheckboxRow
          id={id('patines')}
          name="tienePatines"
          label="Tiene patines propios"
          description="Si no, el club le presta un par para las clases."
          defaultChecked={alumna?.tienePatines}
        />
      </fieldset>
    </>
  )
}
