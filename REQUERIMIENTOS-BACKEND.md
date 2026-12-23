# Requerimientos del backend — Estrella Patín

Lista de todo lo que el backend tiene que resolver para que el front funcione, dividida en **3 demos**.
Cada requerimiento tiene una prioridad:

| Prioridad | Significado |
|---|---|
| **P0** | Bloqueante. Sin esto la demo no se puede mostrar. |
| **P1** | Importante. La demo funciona sin esto, pero queda incompleta. |
| **P2** | Deseable. Mejora la experiencia o la seguridad. |
| **P3** | Extra. Para cuando todo lo demás esté listo. |

Convenciones: API REST con JSON, prefijo `/api`, fechas en ISO (`2026-12-23`), errores como `{ "error": "mensaje" }` con el código HTTP correcto (400 validación, 401 sin sesión, 403 sin permiso, 404 no existe, 409 conflicto).

---

## Roles y permisos

| Rol | Qué puede hacer |
|---|---|
| `alumna` | Ver su panel, su calendario, sus cuotas, subir comprobantes, ver avisos, cambiar su contraseña. |
| `profesora` | Todo lo del panel de profesora: alumnas, asistencia, pagos, eventos, avisos, actividades. |
| `duena` | Todo lo de `profesora` **más** la sección **Profesoras** (crear, desactivar). |

> La dueña también es profesora: en la base conviene una tabla `usuarios` con columna `rol` (`alumna` / `profesora` / `duena`), así una sola cuenta sirve para dar clases y administrar.

**Regla clave:** la UI oculta el botón "Profesoras" a quien no es dueña, pero **eso no es seguridad**. Cada endpoint tiene que verificar el rol en el servidor leyendo el JWT, nunca confiar en lo que mande el front.

---

## Demo 1 — Login, alumnas y calendario

Objetivo: que la profesora pueda entrar, cargar alumnas y armar el calendario; que la alumna pueda entrar y ver su panel.

### Autenticación (JWT + hash)

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 1.1 | P0 | Login con email + contraseña. Compara con **bcrypt** (o argon2) contra el hash guardado. Devuelve el JWT en una **cookie `httpOnly`, `secure`, `sameSite=lax`** (no en localStorage). | `POST /api/auth/login` |
| 1.2 | P0 | El JWT lleva `{ sub: idUsuario, rol, exp }`, firmado con un secreto en variable de entorno (`JWT_SECRET`). Expira en 7 días o menos. | — |
| 1.3 | P0 | Middleware que valida el JWT en cada ruta protegida y rechaza con 401/403. | — |
| 1.4 | P0 | Devolver el usuario de la sesión actual (para mostrar nombre y rol en el header y decidir qué menú ver). | `GET /api/auth/me` |
| 1.5 | P0 | Logout: borra la cookie. Conectar al botón de salir del header. | `POST /api/auth/logout` |
| 1.6 | P0 | **Contraseña inicial = DNI.** Al crear una alumna o profesora, el backend toma el DNI, le saca los puntos (`30.112.334` → `30112334`) y guarda **el hash**, nunca el texto plano. | — |
| 1.7 | P1 | Cambiar contraseña: recibe `{ email, actual, nueva }`, verifica la actual con bcrypt, valida mínimo 8 caracteres y que sea distinta, guarda el nuevo hash. Página: `/cambiar-contrasena`. | `PATCH /api/auth/password` |
| 1.8 | P1 | Columna `debe_cambiar_password` (true al crear). Si está en true, después del login redirigir a `/cambiar-contrasena`. | — |
| 1.9 | P2 | Rate limit en login y cambio de contraseña (ej. 5 intentos / 15 min por IP + email). | — |
| 1.10 | P2 | Al cambiar contraseña, invalidar los JWT anteriores (guardar `password_changed_at` y rechazar tokens emitidos antes). | — |
| 1.11 | P3 | "Olvidé mi contraseña" por email con link de un solo uso. | `POST /api/auth/forgot` |

> En el front, `components/club/login-form.tsx` tiene un selector **"Vista de demo"** y una cookie `rol_demo` para poder navegar la maqueta. **Hay que borrarlos** cuando el login real funcione, y reemplazar `lib/session.ts` por la verificación del JWT.

### Alumnas

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 1.12 | P0 | Listar alumnas con filtros por categoría, estado y búsqueda por nombre/DNI. | `GET /api/alumnas?categoria=&estado=&q=` |
| 1.13 | P0 | Crear alumna (botón **"Nueva alumna"**). Campos: nombre, apellido, fecha de nacimiento, DNI, **email**, contacto de urgencia, obra social, apto físico, estado. Crea también su usuario con rol `alumna` y contraseña = hash del DNI. Email y DNI únicos (409 si ya existen). | `POST /api/alumnas` |
| 1.14 | P0 | Ver ficha de una alumna. | `GET /api/alumnas/:id` |
| 1.15 | P0 | Editar ficha (botón **"Guardar cambios"** en el modal). | `PATCH /api/alumnas/:id` |
| 1.16 | P1 | Cambiar estado (aprobar, pasar a activa/inactiva) desde la tabla. | `PATCH /api/alumnas/:id/estado` |
| 1.17 | P1 | La categoría se calcula por edad en el servidor (Iniciación 4–6, Infantil 7–11, Juvenil 12–17), no se acepta la que mande el front. | — |
| 1.18 | P2 | Alertas de apto físico por vencer (próximos 30 días) para la tarjeta del inicio. | `GET /api/alumnas/aptos-por-vencer` |
| 1.19 | P3 | Cumpleaños del mes (tarjeta de cumpleaños). | `GET /api/alumnas/cumpleanos?mes=12` |

### Profesoras (solo dueña)

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 1.20 | P0 | Listar profesoras activas (lo usa el selector **"Profesora a cargo"** al crear una actividad). Accesible para `profesora` y `duena`. | `GET /api/profesoras` |
| 1.21 | P0 | Crear profesora (botón **"Añadir profesora"**). Solo `duena` → si no, **403**. Contraseña inicial = hash del DNI. | `POST /api/profesoras` |
| 1.22 | P1 | Desactivar / reactivar profesora. Una desactivada no puede loguearse. Solo `duena`. La dueña no se puede desactivar a sí misma. | `PATCH /api/profesoras/:id` |
| 1.23 | P1 | La página `/profesora/profesoras` redirige si el JWT no es de `duena`. | — |

### Calendario y actividades

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 1.24 | P0 | Horarios regulares por categoría (las clases fijas semanales). | `GET /api/horarios` |
| 1.25 | P0 | Actividades del mes (clases extra, competencias, exhibiciones, clases de prueba, feriados). | `GET /api/actividades?desde=&hasta=` |
| 1.26 | P0 | Crear actividad (botón **"Crear actividad"**): tipo, título, categoría, **profesoraId**, fecha, hora inicio/fin, lugar. Validar que `profesoraId` exista y esté activa, y que hora fin > hora inicio. | `POST /api/actividades` |
| 1.27 | P1 | Editar y borrar actividad. | `PATCH` / `DELETE /api/actividades/:id` |
| 1.28 | P1 | La alumna solo recibe las actividades de su categoría + las de `todas`. | — |
| 1.29 | P2 | Avisar si la profesora ya tiene otra actividad en ese horario (409 con mensaje). | — |

---

## Demo 2 — Asistencia, pagos e inscripciones

Objetivo: el día a día del club.

### Asistencia

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 2.1 | P0 | Traer la lista de alumnas de una clase (categoría + fecha). | `GET /api/asistencia?categoria=&fecha=` |
| 2.2 | P0 | Guardar asistencia (botón **"Guardar asistencia"**): lista de `{ alumnaId, presente }`. Si ya existe para esa clase y fecha, se actualiza (upsert). | `PUT /api/asistencia` |
| 2.3 | P1 | Porcentaje de asistencia por alumna (para la ficha). | `GET /api/alumnas/:id/asistencia` |
| 2.4 | P3 | Exportar asistencia del mes a CSV. | `GET /api/asistencia/export?mes=` |

### Pagos / cuotas

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 2.5 | P0 | Listado de cuotas del mes con estado (`pagado`, `pendiente`, `atrasado`, `revision`). | `GET /api/pagos?mes=` |
| 2.6 | P0 | La alumna sube el comprobante (botón **"Subir comprobante"**). Aceptar solo imagen/PDF, máximo 5 MB. El estado pasa a `revision`. | `POST /api/pagos/:id/comprobante` |
| 2.7 | P0 | La profesora aprueba o rechaza (botones **"Marcar pagado"** / **"Rechazar"**). | `PATCH /api/pagos/:id` |
| 2.8 | P1 | La alumna ve solo **su** cuota (filtrar por el `sub` del JWT, nunca por un id que mande el front). | `GET /api/me/pagos` |
| 2.9 | P1 | Tarea programada (cron) el día 1 de cada mes que genera las cuotas, y el día 11 marca `atrasado` las que siguen pendientes. | — |
| 2.10 | P2 | Ver el comprobante con URL firmada que expira (el archivo no debe ser público). | `GET /api/pagos/:id/comprobante` |
| 2.11 | P3 | Pago online (Mercado Pago / Stripe) con verificación por webhook. | — |

### Inscripción / clase de prueba

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 2.12 | P0 | Formulario público `/registro`: crea la alumna en estado `prueba` y una actividad tipo "Clase de prueba" en el horario elegido. Sin login. | `POST /api/inscripciones` |
| 2.13 | P1 | Validar cupo del horario y que la edad corresponda a la categoría. | — |
| 2.14 | P1 | La profesora ve las clases de prueba (tarjeta "Clases de prueba") y puede aprobar → pasa a `activa` y se le habilita el login. | `PATCH /api/alumnas/:id/estado` |
| 2.15 | P2 | Captcha o rate limit en el formulario público. | — |
| 2.16 | P3 | Email de confirmación a la familia. | — |

---

## Demo 3 — Tiempo real (WebSocket), avisos y eventos

Objetivo: varias personas conectadas a la vez. Si la profesora publica un aviso, la alumna lo ve **sin recargar la página**.

### Avisos y eventos (REST)

| # | Prio | Requerimiento | Ruta |
|---|---|---|---|
| 3.1 | P0 | Listar avisos (la alumna ve los de su categoría + generales). | `GET /api/avisos` |
| 3.2 | P0 | Publicar aviso (botón **"Publicar aviso"**): título, mensaje, categoría destino. Solo `profesora`/`duena`. | `POST /api/avisos` |
| 3.3 | P1 | Borrar aviso. | `DELETE /api/avisos/:id` |
| 3.4 | P1 | Eventos/competencias con lista de convocadas. | `GET/POST /api/eventos` |
| 3.5 | P2 | Marcar aviso como leído por alumna (para el contador de no leídos). | `POST /api/avisos/:id/leido` |

### WebSocket

Recomendación: **Socket.IO** (reconexión automática y "rooms" ya resueltos) o `ws` nativo. Si deployás en Vercel, las funciones serverless no mantienen sockets abiertos: usá un servicio aparte (Railway, Render, Fly.io) o un servicio gestionado (Pusher, Ably, Supabase Realtime).

| # | Prio | Requerimiento |
|---|---|---|
| 3.6 | P0 | Servidor WebSocket que **autentica con el mismo JWT** al conectarse (leer la cookie en el handshake). Rechazar conexiones sin token válido. |
| 3.7 | P0 | Al conectarse, unir al usuario a sus rooms: `club` (todos), `categoria:<id>` (alumnas de esa categoría), `staff` (profesoras y dueña), `user:<id>` (privado). |
| 3.8 | P0 | Cuando `POST /api/avisos` guarda en la base, **después** emitir `aviso:nuevo` al room que corresponda. Primero se guarda, después se emite (si el socket falla, el dato no se pierde). |
| 3.9 | P1 | `actividad:creada` / `actividad:actualizada` / `actividad:borrada` → al room de la categoría y a `staff`. El calendario se actualiza solo. |
| 3.10 | P1 | `pago:actualizado` → a `user:<alumnaId>` (la alumna ve "Pagado" al instante) y `pago:comprobante` → a `staff`. |
| 3.11 | P1 | `inscripcion:nueva` → a `staff` (aparece en "Clases de prueba"). |
| 3.12 | P2 | `asistencia:guardada` → a `staff` (si dos profesoras miran la misma lista). |
| 3.13 | P2 | Al reconectar, el cliente pide lo que se perdió (`GET /api/avisos?desde=<fecha>`). |
| 3.14 | P2 | Si una profesora es desactivada, desconectar sus sockets abiertos. |
| 3.15 | P3 | Presencia: mostrar qué profesoras están conectadas. |

#### Formato de los eventos

```json
// servidor → cliente
{ "type": "aviso:nuevo", "data": { "id": "a9", "titulo": "Sin clases el 25", "mensaje": "...", "categoria": "todas", "fecha": "2026-12-23" } }
```

#### Del lado del front (lo que falta conectar)

1. Crear un hook `useClubSocket()` que abra la conexión una sola vez (en `AppShell`).
2. Usar **SWR** para los datos (`useSWR('/api/avisos')`) y, cuando llega un evento, llamar a `mutate('/api/avisos')` para refrescar sin recargar.
3. Mostrar un toast cuando llega `aviso:nuevo`.

```ts
socket.on('aviso:nuevo', () => mutate('/api/avisos'))
```

---

## Seguridad (aplica a todas las demos)

| Prio | Requerimiento |
|---|---|
| P0 | Contraseñas siempre hasheadas con bcrypt (cost ≥ 10). Nunca devolver el hash en ninguna respuesta. |
| P0 | Verificar rol y pertenencia en **cada** endpoint en el servidor. Una alumna nunca puede leer datos de otra cambiando un id en la URL. |
| P0 | Queries parametrizadas (nada de concatenar strings en SQL). |
| P0 | Validar en el servidor todos los campos (tipos, largos, formatos de email/DNI/fecha). Aceptar solo los campos permitidos por endpoint (que nadie mande `rol: "duena"` al editar su perfil). |
| P1 | `JWT_SECRET` y credenciales de la base en variables de entorno, nunca en el código. |
| P1 | CORS limitado al dominio del front. |
| P2 | Logs de acciones sensibles (crear/desactivar profesora, aprobar pagos). |

---

## Resumen de rutas

| Método | Ruta | Rol |
|---|---|---|
| POST | `/api/auth/login` | público |
| POST | `/api/auth/logout` | logueado |
| GET | `/api/auth/me` | logueado |
| PATCH | `/api/auth/password` | público (verifica la actual) |
| GET / POST | `/api/alumnas` | profesora, dueña |
| GET / PATCH | `/api/alumnas/:id` | profesora, dueña |
| PATCH | `/api/alumnas/:id/estado` | profesora, dueña |
| GET | `/api/profesoras` | profesora, dueña |
| POST | `/api/profesoras` | **dueña** |
| PATCH | `/api/profesoras/:id` | **dueña** |
| GET | `/api/horarios` | logueado |
| GET / POST | `/api/actividades` | GET logueado · POST profesora, dueña |
| PATCH / DELETE | `/api/actividades/:id` | profesora, dueña |
| GET / PUT | `/api/asistencia` | profesora, dueña |
| GET | `/api/pagos` | profesora, dueña |
| GET | `/api/me/pagos` | alumna |
| POST | `/api/pagos/:id/comprobante` | alumna (solo su pago) |
| PATCH | `/api/pagos/:id` | profesora, dueña |
| POST | `/api/inscripciones` | público |
| GET / POST | `/api/avisos` | GET logueado · POST profesora, dueña |
| DELETE | `/api/avisos/:id` | profesora, dueña |
| GET / POST | `/api/eventos` | GET logueado · POST profesora, dueña |
| WS | `/ws` (o Socket.IO) | logueado (JWT) |
