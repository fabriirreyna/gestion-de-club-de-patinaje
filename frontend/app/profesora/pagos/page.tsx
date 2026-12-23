import { PageHeading } from '@/components/club/app-shell'
import { PaymentsBoard } from '@/components/club/payments-board'

export default function PagosPage() {
  return (
    <>
      <PageHeading title="Control de pagos" description="Quién pagó, quién debe y comprobantes para revisar." />
      <PaymentsBoard />
    </>
  )
}
