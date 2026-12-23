'use client'

import { CalendarDays, ClipboardCheck, Trophy, UserCog, Users, Wallet } from 'lucide-react'
import { AppShell, type NavItem } from './app-shell'

const PROFESORA_NAV: NavItem[] = [
  { href: '/profesora', label: 'Calendario', icon: CalendarDays },
  { href: '/profesora/alumnas', label: 'Alumnas', icon: Users },
  { href: '/profesora/asistencia', label: 'Asistencia', icon: ClipboardCheck },
  { href: '/profesora/pagos', label: 'Pagos', icon: Wallet },
  { href: '/profesora/eventos', label: 'Eventos', icon: Trophy },
]

const DUENA_NAV: NavItem[] = [
  ...PROFESORA_NAV,
  { href: '/profesora/profesoras', label: 'Profesoras', icon: UserCog },
]

export function ProfesoraShell({ esDuena, children }: { esDuena: boolean; children: React.ReactNode }) {
  return (
    <AppShell
      nav={esDuena ? DUENA_NAV : PROFESORA_NAV}
      user={esDuena ? { nombre: 'Lucía Benítez', rol: 'Dueña · Profesora' } : { nombre: 'Marina Acosta', rol: 'Profesora' }}
    >
      {children}
    </AppShell>
  )
}

export function AlumnaShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell nav={[]} user={{ nombre: 'Valentina Gómez', rol: 'Alumna · Infantil' }}>
      {children}
    </AppShell>
  )
}
