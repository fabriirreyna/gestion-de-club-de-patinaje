// Datos de ejemplo para maquetar la interfaz.
// Reemplazar por las consultas a tu base de datos.

export type CategoriaId = 'iniciacion' | 'infantil' | 'juvenil'

export type Categoria = {
  id: CategoriaId
  nombre: string
  edadMin: number
  edadMax: number
}

export type Horario = {
  id: string
  categoria: CategoriaId
  dia: 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado'
  desde: string
  hasta: string
  profesora: string
}

export type EstadoAlumna = 'activa' | 'pendiente' | 'prueba' | 'inactiva'
export type EstadoPago = 'pagado' | 'pendiente' | 'atrasado' | 'revision'

export type Alumna = {
  id: string
  nombre: string
  apellido: string
  nacimiento: string // YYYY-MM-DD
  dni: string
  email?: string
  contactoUrgencia: { nombre: string; telefono: string }
  aptoFisicoVence: string // YYYY-MM-DD
  restriccionAlimentaria: string | null
  estado: EstadoAlumna
  categoria: CategoriaId
  autorizaFotos: boolean
  tienePatines: boolean
  pago: EstadoPago
  mesesAdeudados: number
}

export type TipoActividad =
  | 'clase'
  | 'liga'
  | 'amistoso'
  | 'clinica'
  | 'muestra'
  | 'feriado'
  | 'prueba'

export type Actividad = {
  id: string
  titulo: string
  fecha: string // YYYY-MM-DD
  desde: string
  hasta: string
  tipo: TipoActividad
  categoria: CategoriaId | 'todas'
  lugar?: string
  profesoraId?: string
}

export type RolUsuario = 'alumna' | 'profesora' | 'duena'

export type Profesora = {
  id: string
  nombre: string
  apellido: string
  email: string
  dni: string
  esDuena: boolean
  activa: boolean
}

export const PROFESORAS: Profesora[] = [
  { id: 'p1', nombre: 'Lucía', apellido: 'Benítez', email: 'lucia@estrellapatin.com', dni: '30.112.334', esDuena: true, activa: true },
  { id: 'p2', nombre: 'Marina', apellido: 'Acosta', email: 'marina@estrellapatin.com', dni: '35.889.001', esDuena: false, activa: true },
  { id: 'p3', nombre: 'Rocío', apellido: 'Herrera', email: 'rocio@estrellapatin.com', dni: '38.420.775', esDuena: false, activa: true },
]

export function profesoraNombre(id?: string) {
  const p = PROFESORAS.find((x) => x.id === id)
  return p ? `${p.nombre} ${p.apellido}` : null
}

export type Aviso = {
  id: string
  titulo: string
  detalle: string
  fecha: string
}

export const HOY = new Date(2026, 11, 23)
export const HOY_ISO = '2026-12-23'

export const CATEGORIAS: Categoria[] = [
  { id: 'iniciacion', nombre: 'Iniciación', edadMin: 4, edadMax: 6 },
  { id: 'infantil', nombre: 'Infantil', edadMin: 7, edadMax: 10 },
  { id: 'juvenil', nombre: 'Juvenil', edadMin: 11, edadMax: 15 },
]

export const HORARIOS: Horario[] = [
  { id: 'h1', categoria: 'iniciacion', dia: 'Martes', desde: '17:00', hasta: '18:00', profesora: 'Lucía' },
  { id: 'h2', categoria: 'iniciacion', dia: 'Jueves', desde: '17:00', hasta: '18:00', profesora: 'Lucía' },
  { id: 'h3', categoria: 'infantil', dia: 'Lunes', desde: '18:00', hasta: '19:00', profesora: 'Lucía' },
  { id: 'h4', categoria: 'infantil', dia: 'Miércoles', desde: '18:00', hasta: '19:00', profesora: 'Lucía' },
  { id: 'h5', categoria: 'juvenil', dia: 'Lunes', desde: '19:00', hasta: '20:30', profesora: 'Marina' },
  { id: 'h6', categoria: 'juvenil', dia: 'Miércoles', desde: '19:00', hasta: '20:30', profesora: 'Marina' },
  { id: 'h7', categoria: 'juvenil', dia: 'Sábado', desde: '10:00', hasta: '12:00', profesora: 'Marina' },
]

export const ALUMNAS: Alumna[] = [
  { id: 'a1', nombre: 'Valentina', apellido: 'Gómez', nacimiento: '2017-12-04', dni: '50.123.456', contactoUrgencia: { nombre: 'Laura (mamá)', telefono: '11 5555-1201' }, aptoFisicoVence: '2027-03-10', restriccionAlimentaria: null, estado: 'activa', categoria: 'infantil', autorizaFotos: true, tienePatines: true, pago: 'pagado', mesesAdeudados: 0 },
  { id: 'a2', nombre: 'Sofía', apellido: 'Martínez', nacimiento: '2013-12-18', dni: '47.889.120', contactoUrgencia: { nombre: 'Jorge (papá)', telefono: '11 5555-3344' }, aptoFisicoVence: '2026-12-30', restriccionAlimentaria: 'Celiaquía', estado: 'activa', categoria: 'juvenil', autorizaFotos: true, tienePatines: true, pago: 'atrasado', mesesAdeudados: 2 },
  { id: 'a3', nombre: 'Martina', apellido: 'López', nacimiento: '2020-05-22', dni: '53.441.002', contactoUrgencia: { nombre: 'Carla (mamá)', telefono: '11 5555-8890' }, aptoFisicoVence: '2027-06-01', restriccionAlimentaria: null, estado: 'activa', categoria: 'iniciacion', autorizaFotos: false, tienePatines: false, pago: 'pendiente', mesesAdeudados: 1 },
  { id: 'a4', nombre: 'Catalina', apellido: 'Fernández', nacimiento: '2016-12-27', dni: '49.771.333', contactoUrgencia: { nombre: 'Paula (mamá)', telefono: '11 5555-2210' }, aptoFisicoVence: '2027-02-14', restriccionAlimentaria: 'Intolerancia a la lactosa', estado: 'activa', categoria: 'infantil', autorizaFotos: true, tienePatines: true, pago: 'revision', mesesAdeudados: 0 },
  { id: 'a5', nombre: 'Emma', apellido: 'Rodríguez', nacimiento: '2012-08-09', dni: '46.302.118', contactoUrgencia: { nombre: 'Diego (papá)', telefono: '11 5555-7765' }, aptoFisicoVence: '2026-11-20', restriccionAlimentaria: null, estado: 'activa', categoria: 'juvenil', autorizaFotos: true, tienePatines: true, pago: 'pagado', mesesAdeudados: 0 },
  { id: 'a6', nombre: 'Isabella', apellido: 'Pérez', nacimiento: '2018-03-15', dni: '51.006.774', contactoUrgencia: { nombre: 'Ana (mamá)', telefono: '11 5555-4401' }, aptoFisicoVence: '2027-04-02', restriccionAlimentaria: null, estado: 'prueba', categoria: 'infantil', autorizaFotos: false, tienePatines: false, pago: 'pendiente', mesesAdeudados: 0 },
  { id: 'a7', nombre: 'Olivia', apellido: 'Sánchez', nacimiento: '2021-01-30', dni: '54.212.909', contactoUrgencia: { nombre: 'Romina (mamá)', telefono: '11 5555-6602' }, aptoFisicoVence: '2027-01-15', restriccionAlimentaria: 'Alergia al maní', estado: 'pendiente', categoria: 'iniciacion', autorizaFotos: true, tienePatines: false, pago: 'pendiente', mesesAdeudados: 0 },
  { id: 'a8', nombre: 'Mía', apellido: 'Díaz', nacimiento: '2014-12-11', dni: '48.553.661', contactoUrgencia: { nombre: 'Silvia (abuela)', telefono: '11 5555-9087' }, aptoFisicoVence: '2027-05-20', restriccionAlimentaria: null, estado: 'activa', categoria: 'juvenil', autorizaFotos: true, tienePatines: true, pago: 'pagado', mesesAdeudados: 0 },
  { id: 'a9', nombre: 'Julieta', apellido: 'Romero', nacimiento: '2015-07-03', dni: '48.990.245', contactoUrgencia: { nombre: 'Marcos (papá)', telefono: '11 5555-1123' }, aptoFisicoVence: '2027-07-08', restriccionAlimentaria: null, estado: 'inactiva', categoria: 'infantil', autorizaFotos: false, tienePatines: true, pago: 'pendiente', mesesAdeudados: 0 },
]

export const ACTIVIDADES: Actividad[] = [
  { id: 'ev1', titulo: 'Liga Metropolitana — Fecha 4', fecha: '2026-12-05', desde: '09:00', hasta: '18:00', tipo: 'liga', categoria: 'juvenil', lugar: 'Polideportivo Norte' },
  { id: 'ev2', titulo: 'Amistoso con Club Ruedas', fecha: '2026-12-12', desde: '15:00', hasta: '18:00', tipo: 'amistoso', categoria: 'infantil', lugar: 'Nuestra pista' },
  { id: 'ev3', titulo: 'Clínica de saltos', fecha: '2026-12-14', desde: '17:00', hasta: '19:00', tipo: 'clinica', categoria: 'todas', lugar: 'Nuestra pista' },
  { id: 'ev4', titulo: 'Muestra de fin de año', fecha: '2026-12-19', desde: '18:00', hasta: '21:00', tipo: 'muestra', categoria: 'todas', lugar: 'Teatro Municipal' },
  { id: 'ev5', titulo: 'Clase de prueba — Isabella P.', fecha: '2026-12-23', desde: '18:00', hasta: '19:00', tipo: 'prueba', categoria: 'infantil' },
  { id: 'ev6', titulo: 'Navidad — sin clases', fecha: '2026-12-25', desde: '00:00', hasta: '23:59', tipo: 'feriado', categoria: 'todas' },
  { id: 'ev7', titulo: 'Clase de prueba — Olivia S.', fecha: '2026-12-29', desde: '17:00', hasta: '18:00', tipo: 'prueba', categoria: 'iniciacion' },
  { id: 'ev8', titulo: 'Año nuevo — sin clases', fecha: '2026-12-31', desde: '00:00', hasta: '23:59', tipo: 'feriado', categoria: 'todas' },
]

export const AVISOS: Aviso[] = [
  { id: 'n1', titulo: 'Receso de verano', detalle: 'Del 2 al 15 de enero no hay clases. Volvemos el lunes 18.', fecha: '2026-12-20' },
  { id: 'n2', titulo: 'Renovación de apto físico', detalle: 'Recordá traer el apto físico actualizado antes de marzo.', fecha: '2026-12-15' },
  { id: 'n3', titulo: 'Fotos de la muestra', detalle: 'Ya están disponibles las fotos de la muestra (solo alumnas con autorización).', fecha: '2026-12-21' },
]

export const TIPO_LABEL: Record<TipoActividad, string> = {
  clase: 'Clase',
  liga: 'Liga',
  amistoso: 'Amistoso',
  clinica: 'Clínica',
  muestra: 'Muestra',
  feriado: 'Feriado',
  prueba: 'Clase de prueba',
}

export const ESTADO_ALUMNA_LABEL: Record<EstadoAlumna, string> = {
  activa: 'Activa',
  pendiente: 'Pendiente',
  prueba: 'Clase de prueba',
  inactiva: 'Inactiva',
}

export const ESTADO_PAGO_LABEL: Record<EstadoPago, string> = {
  pagado: 'Pagado',
  pendiente: 'Pendiente',
  atrasado: 'Atrasado',
  revision: 'Comprobante en revisión',
}

export function categoriaNombre(id: CategoriaId | 'todas') {
  if (id === 'todas') return 'Todas'
  return CATEGORIAS.find((c) => c.id === id)?.nombre ?? id
}

export function calcularEdad(nacimiento: string, ref: Date = HOY) {
  const [y, m, d] = nacimiento.split('-').map(Number)
  let edad = ref.getFullYear() - y
  const antesDelCumple =
    ref.getMonth() + 1 < m || (ref.getMonth() + 1 === m && ref.getDate() < d)
  if (antesDelCumple) edad--
  return edad
}

export function categoriaPorEdad(edad: number) {
  return CATEGORIAS.find((c) => edad >= c.edadMin && edad <= c.edadMax) ?? null
}

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
