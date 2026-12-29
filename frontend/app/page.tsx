import Image from 'next/image'
import { LoginForm } from '@/components/club/login-form'
import { LoginBgSlider } from '@/components/club/login-bg-slider'


import { Dancing_Script } from "next/font/google";

const cursiva = Dancing_Script({ subsets: ["latin"], weight: "700" });

export default function Page() {
  return (
    <main className="min-h-dvh overflow-hidden bg-card">
      <div className="grid min-h-dvh w-full grid-cols-1 overflow-hidden lg:grid-cols-2">
        <div className="login-enter-bottom relative hidden overflow-hidden lg:block">
          <LoginBgSlider />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-0 h-56 bg-linear-to-b from-[#2e1065]/50 to-transparent"
          />
          <div className="pointer-events-none relative z-10 flex h-full flex-col justify-start p-10 pt-14 pr-16 xl:p-14 xl:pt-20 xl:pr-20">
            <h2 className={`${cursiva.className} entrar-izquierda font-heading text-7xl italic leading-[1.08] font-bold tracking-tight text-balance text-white drop-shadow-[0_2px_12px_rgba(46,16,101,0.45)] xl:text-8xl`}>
              Bienvenido a Innova ...
            </h2>
            <h3 className={`${cursiva.className} entrar-izquierda mt-6 max-w-[42rem] text-lg text-white/90 drop-shadow-[0_1px_2px_rgba(46,16,101,0.45)]`}>
              Consulta Horarios, Asistencias, Cuotas y Competencias para Alumnas y Profesoras de la escuela de patín artístico Innova.
            </h3>
          </div>
        </div>

        <section className="login-enter-right relative z-10 flex flex-col justify-center bg-violet-400 p-6 sm:p-10 lg:-ml-6 lg:rounded-l-3xl lg:p-12">
          <div className={`${cursiva.className} mx-auto flex w-full max-w-md flex-col gap-6 italic`}>
            <div className="flex flex-col items-center gap-3 text-center italic">
              <Image src="/logo-6.png" alt="Innova" width={96} height={89} priority className="rodar" />
              <div className={`${cursiva.className} flex flex-col gap-1 italic`}>
                <h1 className={`${cursiva.className} text-2xl font-bold tracking-tight text-white`}>Iniciar sesión</h1>
                <p className="text-sm text-white/90">
                  Entrá a tu panel de alumna o profesora.
                </p>
              </div>
            </div>
            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  )
}
