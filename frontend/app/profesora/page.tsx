import { PageHeading } from '@/components/club/app-shell'
import { MonthCalendar } from '@/components/club/month-calendar'
import { BirthdaysCard, SchedulesWidget, TrialsCard } from '@/components/club/widgets'
import { TodaySummary } from '@/components/club/today-summary'

export default function ProfesoraHome() {
  return (
    <>
      <PageHeading
        title="Hola, Lucía"
        description="Miércoles 23 de diciembre · Esto es lo que pasa en el club este mes."
      />
      <TodaySummary />
      <MonthCalendar canCreate />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SchedulesWidget profesora="Lucía" />
        <TrialsCard />
        <BirthdaysCard />
      </div>
    </>
  )
}
