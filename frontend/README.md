# Estrella Patín — Frontend

Front de gestión de un club de patinaje artístico: calendario, alumnas, asistencia, cuotas, eventos y avisos, con paneles para **alumnas**, **profesoras** y la **dueña** del club.

Este repo es **solo la interfaz**. Todos los datos son de ejemplo (`lib/data.ts`) y cada lugar donde hay que llamar al backend está marcado con un comentario `// TODO:`. La lista completa de lo que tiene que hacer el backend está en [`docs/REQUERIMIENTOS-BACKEND.md`](docs/REQUERIMIENTOS-BACKEND.md).

## Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript**
- **Tailwind CSS v4** (tokens de color en `app/globals.css`)
- **shadcn/ui** (`components/ui`) e íconos **lucide-react**
- Fuentes: Bricolage Grotesque (títulos) y Geist (texto)

## Cómo correrlo

```bash
npm install
npm run dev
```

Abrí `http://localhost:3000`. En el login, el selector **"Vista de demo"** (Alumna / Profesora / Dueña) te deja recorrer cada panel sin backend. Cualquier email y contraseña sirven.

## Páginas

| Ruta | Quién la ve | Qué hace |
|---|---|---|
| `/` | público | Login (email + contraseña). Link a cambiar contraseña y a clase de prueba. |
| `/cambiar-contrasena` | público | Cambia la contraseña inicial (el DNI) por una propia. |
| `/registro` | público | Asistente para agendar una clase de prueba. |
| `/alumna` | alumna | Su calendario, cuota del mes (subir comprobante), avisos y horarios. |
| `/profesora` | profesora, dueña | Inicio: clases de hoy, cuotas pendientes, aptos por vencer, calendario y "Crear actividad". |
| `/profesora/alumnas` | profesora, dueña | Tabla de alumnas, filtros, ficha, "Nueva alumna" (pide email; contraseña inicial = DNI). |
| `/profesora/asistencia` | profesora, dueña | Tomar asistencia por clase. |
| `/profesora/pagos` | profesora, dueña | Control de cuotas y comprobantes. |
| `/profesora/eventos` | profesora, dueña | Competencias/exhibiciones y publicar avisos. |
| `/profesora/profesoras` | **solo dueña** | Añadir y desactivar profesoras. Para otro rol no aparece en el menú y la ruta redirige. |

## Estructura

```
app/
  page.tsx                 Login
  cambiar-contrasena/      Cambio de contraseña
  registro/                Clase de prueba
  alumna/                  Panel alumna
  profesora/
    layout.tsx             Decide si muestra el menú de dueña
    page.tsx               Inicio profesora
    alumnas/ asistencia/ pagos/ eventos/ profesoras/
components/club/
  app-shell.tsx            Header, logo, navegación, PageHeading
  shells.tsx               Menús de profesora / dueña / alumna
  primitives.tsx           Modal, Field, TextInput, SelectInput, Pill, Avatar…
  month-calendar.tsx       Calendario mensual
  create-activity-dialog.tsx  Crear actividad (incluye "Profesora a cargo")
  students-manager.tsx     ABM de alumnas
  student-fields.tsx       Campos compartidos de la ficha de alumna
  teachers-manager.tsx     ABM de profesoras (dueña)
  attendance-sheet.tsx     Asistencia
  payments-board.tsx       Pagos (profesora)
  fee-card.tsx             Cuota (alumna)
  events-board.tsx         Eventos y avisos
  signup-wizard.tsx        Registro de clase de prueba
  login-form.tsx           Login
  change-password-form.tsx Cambio de contraseña
  today-summary.tsx, widgets.tsx  Tarjetas del inicio
lib/
  data.ts                  Tipos + datos de ejemplo (reemplazar por la API)
  session.ts               Rol de la demo (reemplazar por verificación del JWT)
docs/
  REQUERIMIENTOS-BACKEND.md
```

## Modelo de datos (tipos en `lib/data.ts`)

- `Alumna` — nombre, apellido, nacimiento, DNI, email, categoría, estado, pago, apto físico, contacto de urgencia.
- `Profesora` — nombre, apellido, email, DNI, `esDuena`, `activa`.
- `Actividad` — tipo, título, fecha, horas, categoría, lugar, `profesoraId`.
- `Horario`, `Categoria`, `Aviso`, `EstadoAlumna`, `EstadoPago`, `RolUsuario`.

Usá estos tipos como contrato con el backend: si la API devuelve la misma forma, los componentes no cambian.

## Conectar el backend

1. **Buscá los `TODO:`** en `components/club/`. Cada uno dice qué endpoint llamar.
2. **Reemplazá los datos de ejemplo** de `lib/data.ts` por fetch. Recomendado: **SWR** en componentes cliente (`useSWR('/api/alumnas')`) o fetch en Server Components para las páginas.
3. **Login real:** en `login-form.tsx` borrá el selector "Vista de demo" y la cookie `rol_demo`; hacé `POST /api/auth/login` y que el backend setee el JWT en una cookie `httpOnly`.
4. **Roles:** reemplazá `getRolDemo()` en `lib/session.ts` por la lectura/verificación del JWT (o por `GET /api/auth/me`). Ese valor decide el menú de dueña en `app/profesora/layout.tsx`.
5. **Proteger rutas:** agregá un `proxy.ts` (antes `middleware.ts`) que mande a `/` si no hay sesión, y a `/alumna` si una alumna intenta entrar a `/profesora`.
6. **Tiempo real:** abrí el WebSocket una vez en `AppShell` y, al recibir un evento, llamá a `mutate()` de SWR para refrescar la lista sin recargar. Detalle de eventos en la sección "Demo 3" de los requerimientos.

> Ocultar un botón en el front no es seguridad: el backend tiene que rechazar con 403 cualquier acción que el rol no permita.

## Diseño

- Colores definidos como tokens en `app/globals.css` (`--primary` azul, `--accent` rosa `#e7569a`). Usá las clases `bg-primary`, `text-accent`, etc., no colores sueltos.
- Cada categoría tiene su color (Iniciación rosa, Infantil azul, Juvenil verde) vía `CategoryDot` y `activityStyle` en `primitives.tsx`.
- Formularios accesibles: cada input tiene `label` asociado vía `Field`; los modales cierran con Escape.
