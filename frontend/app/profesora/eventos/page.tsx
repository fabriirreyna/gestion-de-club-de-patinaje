import { PageHeading } from '@/components/club/app-shell'
import { EventsBoard } from '@/components/club/events-board'

export default function EventosPage() {
  return (
    <>
      <PageHeading title="Eventos y competencias" description="Ligas, amistosos, clínicas y muestras del club." />
      <EventsBoard />
    </>
  )
}
