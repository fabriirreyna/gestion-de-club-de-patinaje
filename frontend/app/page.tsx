import { Logo } from '@/components/club/app-shell'
import { LoginForm } from '@/components/club/login-form'
import { CategoryDot } from '@/components/club/primitives'
import { CATEGORIAS } from '@/lib/data'

export default function Page() {
  return (
    <main className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 bg-primary p-6 text-primary-foreground md:p-10">
        <div className="w-fit rounded-xl bg-card px-3 py-2 text-card-foreground">
          <Logo />
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-4xl leading-tight font-bold text-balance md:text-5xl">
            Todo el club de patín, en un solo lugar.
          </h1>
          <p className="max-w-md leading-relaxed opacity-90 text-pretty">
            Horarios, asistencias, cuotas y competencias. Para alumnas, familias y profesoras.
          </p>
        </div>
        <ul className="flex flex-wrap gap-2 text-sm">
          {CATEGORIAS.map((c) => (
            <li key={c.id} className="flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1.5">
              <CategoryDot categoria={c.id} />
              {c.nombre} · {c.edadMin}–{c.edadMax} años
            </li>
          ))}
        </ul>
      </section>
      <section className="flex items-center justify-center p-6 md:p-10">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold">Iniciar sesión</h2>
            <p className="text-sm text-muted-foreground">Entrá a tu panel de alumna o profesora.</p>
          </div>
          <LoginForm />
        </div>
      </section>
    </main>
  )
}
