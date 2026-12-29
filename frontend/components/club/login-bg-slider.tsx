'use client' 

import { useEffect, useState } from 'react'


const DIAPOSITIVAS = ['/patin-1.jpeg', '/patin-2.jpeg', '/patin-3.jpeg', '/patin-4.jpeg', '/patin-5.jpeg']

export function LoginBgSlider() {
  
  const [index, setIndex] = useState(0)

  
  useEffect(() => {
    const id = setInterval(() => {
      
      setIndex((prev) => (prev + 1) % DIAPOSITIVAS.length)
    }, 5000)

    
    return () => clearInterval(id)
  }, []) 

  return (
    
    <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
      {/* Tira horizontal que se corre a la izquierda según `index` */}
      <div
        className="flex h-full w-full transition-transform duration-2000 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {DIAPOSITIVAS.map((src, i) => (
         
          <div key={i} className="h-full w-full shrink-0" style={{ backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        ))}
      </div>

      {/* Velo semitransparente encima de la tira */}
      <div className="absolute inset-0 bg-background/8 backdrop-blur-[2px]" />

      {/* Degradé violeta desde abajo */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#6d28d9]/70 via-[#a855f7]/25 to-transparent" />
    </div>
  )
}