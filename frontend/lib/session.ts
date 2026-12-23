import { cookies } from 'next/headers'
import type { RolUsuario } from './data'

// Solo para la maqueta: lee el rol elegido en el login.
// Reemplazar por la verificación del JWT (cookie httpOnly) emitido por tu backend.
export async function getRolDemo(): Promise<RolUsuario> {
  const rol = (await cookies()).get('rol_demo')?.value
  return rol === 'duena' || rol === 'profesora' ? rol : 'alumna'
}
