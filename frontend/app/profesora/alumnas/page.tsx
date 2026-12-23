import { PageHeading } from '@/components/club/app-shell'
import { StudentsManager } from '@/components/club/students-manager'

export default function AlumnasPage() {
  return (
    <>
      <PageHeading
        title="Alumnas"
        description="Aprobá registros nuevos, cargá alumnas a mano y mantené sus fichas al día."
      />
      <StudentsManager />
    </>
  )
}
