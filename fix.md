# Fix Log — Unalome

## ✅ Corregidos

| # | Archivo | Problema |
|---|---------|----------|
| 1 | `submissions.controller.js` | URL de archivos subidos incorrecta → 404 |
| 2 | `programs.service.js`, `programs.controller.js` | ALUMNO veía todos los programas (sin enrollment filter) |
| 3 | `modules.service.js` | ALUMNO veía progreso de cualquier programa |
| 4 | `submissions.service.js`, `orders.service.js`, `certificates.service.js` | 3 instancias de Nodemailer → creado `src/config/email.js` singleton |
| 5 | `EntregasReview.jsx`, `vite.config.js` | `localhost:3001` hardcodeado → proxy `/uploads` + ruta relativa |
| S1 | `app.js`, `auth.routes.js` | `helmet()` + rate limiting global (100/15min) + auth (10/15min) |
| 6 | `submissions.service.js` | `calificacion: 0` se guardaba como `null` |
| 7 | `courses.service.js`, `courses.controller.js` | Admin no veía módulos ocultos de cursos |
| 8 | `chat.service.js` | `sendMessage` no validaba `receiverId` |
| 9 | `CheckoutPage.jsx` | Sin rollback en carrito multi-item |
| 10 | `ProgramaManager.jsx` | Delete optimista sin rollback |
| 11 | `users.service.js`, `auth.service.js`, `orders.service.js` | Race conditions TOCTOU envueltas en `$transaction`/try-catch P2002 |
| 12 | `users.service.js` | Checks `name &&` → `name !== undefined &&` |
| 13 | `programs.service.js` | `_count.modules` ya filtraba para ALUMNO (resuelto en bug 2) |
| 14 | `server.js` | Segundo PrismaClient reemplazado por import de `config/db.js` |
| 15 | `programs.service.js` | deleteProgram cascada: elimina Submissions y ModuleProgress antes que módulos |
| 16 | `orders.controller.js`, `orders.service.js` | `adminId` eliminado de confirmOrder |
| 17 | 5 frontend `.catch(console.error)` | Reemplazados con `setError(...)` para feedback visual |
| 18 | 5 frontend `toLocaleString` | Agregado `Number(price)` guard |
| 19 | `CourseDetailPage.jsx` | `courseModules?.length` optional chaining |
| 20 | `AlumnoDashboard.jsx` | `(entregas || []).filter(...)` guard |
| 21 | `UsersManager.jsx` | `parseInt(enrollProgramId)` |
| 22 | `CoursesManager.jsx` | Agregado `'TAREA'` + `ClipboardList` icon |
| 24 | `certificates.controller.js` | Validación de `estado` antes de pasar al service |
| 25 | `RegisterPage.jsx` | Errores password acumulados en array en vez de sobrescribir |
| 26 | `LandingPage.jsx` | `.catch(() => {})` → `console.error` |
| 27 | `AppRouter.jsx` | `/unauthorized` → redirige a `/` |
| 28 | `api/axios.js` | Interceptor normalizado a `{ message, ...data }` |
| 29 | `ModuloPage.jsx` | `e.target.value = ''` post-set para permitir re-selección |
| 30 | `ProgramaPage.jsx`, `MisEntregas.jsx` | `new Date(…)` con guard `?` |

## ✅ Todos los bugs corregidos
