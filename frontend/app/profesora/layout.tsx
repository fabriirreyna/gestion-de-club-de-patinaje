import { ProfesoraShell } from '@/components/club/shells'
import { getRolDemo } from '@/lib/session'

export default async function ProfesoraLayout({ children }: { children: React.ReactNode }) {
  const esDuena = (await getRolDemo()) === 'duena'
  return <ProfesoraShell esDuena={esDuena}>{children}</ProfesoraShell>
}
