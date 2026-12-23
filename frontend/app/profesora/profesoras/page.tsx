import { redirect } from 'next/navigation'
import { PageHeading } from '@/components/club/app-shell'
import { TeachersManager } from '@/components/club/teachers-manager'
import { getRolDemo } from '@/lib/session'

export default async function ProfesorasPage() {
  if ((await getRolDemo()) !== 'duena') redirect('/profesora')

  return (
    <>
      <PageHeading
        title="Profesoras"
        description="Solo la dueña del club ve esta sección. Creá cuentas para las profesoras y gestioná su acceso."
      />
      <TeachersManager />
    </>
  )
}
