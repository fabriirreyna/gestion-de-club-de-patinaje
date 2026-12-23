import { PageHeading } from '@/components/club/app-shell'
import { AttendanceSheet } from '@/components/club/attendance-sheet'

export default function AsistenciaPage() {
  return (
    <>
      <PageHeading title="Asistencia de hoy" description="Miércoles 23 de diciembre · Elegí la clase y marcá quién vino." />
      <AttendanceSheet />
    </>
  )
}
