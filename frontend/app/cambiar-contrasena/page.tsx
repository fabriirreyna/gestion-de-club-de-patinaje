import type { Metadata } from 'next'
import { Logo } from '@/components/club/app-shell'
import { ChangePasswordForm } from '@/components/club/change-password-form'

export const metadata: Metadata = { title: 'Cambiar contraseña · Estrella Patín' }

export default function CambiarContrasenaPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Logo />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Cambiar contraseña</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Elegí una contraseña propia para reemplazar la inicial (tu DNI).
          </p>
        </div>
        <ChangePasswordForm />
      </div>
    </main>
  )
}
