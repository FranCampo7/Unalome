
**Proyecto:** Unalome — Plataforma Educativa  
**Sesión:** Bug fixes completo (11-30) + Seguridad

---

## 🎯 Objetivo del día

- Fixear bugs medios 11-22 y bajos 24-30 de la auditoría
- Dejar todos los bugs identificados en `fix.md` corregidos
- Sincronizar `AGENTS.md` con los cambios de arquitectura

---

## ✅ Qué logré hoy

**Bug 11 — Race conditions TOCTOU (3 archivos)**

- `users.service.js` — `enrollAlumno` envuelto en `prisma.$transaction` para atomicidad check + create
- `auth.service.js` — `registerService` reescrito: elimina el check previo, captura `P2002` de unique constraint
- `orders.service.js` — `createOrder` envuelto en `$transaction` con `findUnique` + `create` atómicos

**Bug 12 — Inconsistent checks en users.service**

- `updateUser`: cambiados `nombre &&` / `apellido &&` / `email &&` / `rol &&` por `!== undefined &&` para permitir strings vacíos

**Bug 14 — Doble PrismaClient**

- `server.js`: elimina `import { PrismaClient }` y `new PrismaClient()` — ahora importa `prisma` desde `src/config/db.js`

**Bug 15 — deleteProgram sin cascada**

- Antes de `module.deleteMany`, consulta `moduleIds` y ejecuta `submission.deleteMany` + `moduleProgress.deleteMany` con `moduloProgramaId: { in: moduleIds }`

**Bug 16 — adminId no usado**

- `orders.controller.js:16` — elimina `req.usuario.id` de la llamada a `confirmOrder`
- `orders.service.js:64` — firma simplificada a `(orderId, { comprobante, alias })`

**Bug 17 — .catch(console.error) sin feedback (5 archivos)**

- `UsersManager.jsx` → `catch(err => setError(err.message || 'Error al inscribir alumno.'))`
- `MisCursos.jsx` → `catch(err => setError(err.message || 'Error al cargar cursos.'))`
- `MisEntregas.jsx` → `catch(err => setError(err.message || 'Error al cargar entregas.'))`
- `DocenteDashboard.jsx` → `catch(err => setError(err.message || 'Error al cargar datos.'))`
- `EntregasReview.jsx` → `catch(err => setError(err.message || 'Error al cargar entregas.'))`

**Bug 18 — precio.toLocaleString() sin guard (5 archivos)**

- `LandingPage.jsx`, `CartPage.jsx`, `CourseDetailPage.jsx`, `CheckoutPage.jsx`, `CoursesPage.jsx` — envueltos en `Number(…)` para evitar crash si `precio` llega como string

**Bug 19 — courseModules undefined en CourseDetailPage**

- Reemplazados `curso.courseModules.length`, `.map(...)`, y `idx < curso.courseModules.length` con `?.` y `?? 0`

**Bug 20 — submissions undefined en AlumnoDashboard**

- `setEntregas(entRes.data.submissions)` → `(entregas || []).filter(...)` en las dos líneas de filtrado

**Bug 21 — enrollProgramId sin parseInt**

- `UsersManager.jsx:167` — `parseInt(enrollProgramId)` al enviar a la API

**Bug 22 — Falta TAREA en CoursesManager**

- Agregado `'TAREA'` al array de tipos + `ClipboardList` icono + label "Tarea" + import

**Bug 24 — certificados ?estado=INVALID da 500**

- `certificates.controller.js`: valida `estado` contra `['SOLICITADO', 'EMITIDO']` antes de llamar al service, responde 400 si es inválido

**Bug 25 — Errores password se sobrescriben**

- `RegisterPage.jsx`: acumula errores en array `errPass` y los une con `join(' ')` en vez de sobrescribir la misma key

**Bug 26 — Error API silenciado en LandingPage**

- `.catch(() => {})` → `.catch(err => console.error('Error al cargar cursos en landing:', err))`

**Bug 27 — Ruta /unauthorized no existe**

- `AppRouter.jsx`: redirect a `/` en vez de `/unauthorized`

**Bug 28 — Error reject tipos inconsistentes en axios interceptor**

- Normalizado: siempre rechaza `{ message, ...response.data }` — el catch de los componentes siempre recibe un objeto con `.message`

**Bug 29 — File input no permite re-seleccionar**

- `ModuloPage.jsx`: agrega `e.target.value = ''` después de `setArchivo` para que onChange dispare incluso con el mismo archivo

**Bug 30 — new Date(null) sin guard**

- `ProgramaPage.jsx:210` y `MisEntregas.jsx:132`: `aviso.createdAt ? new Date(…) : ''` y `entrega.updatedAt ? new Date(…) : ''`

---

## 🐞 Problemas / Bugs encontrados

- Todos los 30 bugs + 1 hallazgo de seguridad (S1: helmet + rate limiting) están corregidos y verificados con `node -c` en todos los archivos backend modificados.
- No se detectaron bugs nuevos durante las correcciones.

---

## 🔄 Decisiones tomadas

- `registerService` ahora omite el check previo de email y captura el error `P2002` de Prisma — esto es más seguro contra TOCTOU y más simple.
- `deleteProgram` usa dos `deleteMany` manuales (submissions + moduleProgress) antes de borrar módulos, en vez de depender de `onDelete: Cascade` en el schema (que requeriría migración).
- El archivo `fix.md` se actualizó: todos los bugs pasan de ⬜ a ✅, y se marca como "Todos los bugs corregidos".
- Bug 13 (ya corregido en sesión anterior) y bug 23 (soft-delete con label "desactivar" que es correcto) no requirieron cambios.

---

## 📌 Próximos pasos

1. **Chat frontend** — implementar `ChatPage.jsx` + conectar con API REST existente
2. **Drag & drop** — reordenamiento de módulos en `ProgramaManager` con `@dnd-kit`
3. **Fixes deploy** — mover alias de transferencia a `.env`, agregar `tiempoEstimadoMin` a `Module`
4. **Paginación** — agregar paginación a endpoints con muchos resultados (submissions, orders, users)
5. **Testing** — preparar suite básica con los frameworks disponibles

---

## ⛔ Bloqueadores

- Ninguno. El código está sintácticamente verificado y los 30 bugs están corregidos.

---

## 📝 Notas adicionales / Ideas

- La migración de Prisma `npx prisma migrate deploy` no está cacheada en `.gitignore` — revisar antes del deploy.
- Considerar agregar `tiempoEstimadoMin` en `Module` como campo opcional (mejora retención).
- MercadoPago Checkout Pro como reemplazo del flujo manual de órdenes.
- WebSockets / SSE pendiente para el chat.
