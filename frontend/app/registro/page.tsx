import { Logo } from '@/components/club/app-shell'
import { SignupWizard } from '@/components/club/signup-wizard'

export const metadata = { title: 'Agendar clase de prueba · Estrella Patín' }

export default function RegistroPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-8 px-4 py-8 md:py-12">
      <Logo />
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-balance">Agendá tu clase de prueba</h1>
        <p className="leading-relaxed text-muted-foreground text-pretty">
          Es gratis. Si no tenés patines, te prestamos un par.
        </p>
      </div>
      <SignupWizard />
    </main>
  )
}
