
**Proyecto:** Unalome — Plataforma Educativa  
**Sesión:** Auditoría + Fase 1 fixes + Fase 2 Subject

---

## 🎯 Objetivo del día

- Realizar una auditoría completa de la arquitectura actual de Unalome (roles, estructura de contenidos, seguridad)
- Ejecutar todos los fixes de la Fase 1 (bugs detectados en la auditoría)
- Arrancar e implementar la Fase 2: nivel intermedio `Subject` entre `Program` y `Module`

---

## ✅ Qué logré hoy

**Auditoría completa del proyecto**

- Análisis de roles y RBAC (Admin, Docente, Alumno)
- Evaluación de la jerarquía de contenidos actual (`Program → Module`)
- Comparación con estándares EdTech (Moodle, Canvas, Coursera)
- Identificación de problemas de seguridad, UX y escalabilidad
- Propuesta de modelo de 4 niveles con plan de migración en 3 fases

**Fase 1 — Fixes inmediatos (7 archivos)**

- `ProgramaManager.jsx` — fix del bug de recarga tras crear módulo (orden `cerrarForm → cargarDatos`), prop `readOnly` para admin, `backTo` dinámico
- `AppRouter.jsx` — ruta `/docente/programas/:id` restringida solo a DOCENTE; nueva ruta `/admin/programas/:id` con `readOnly`
- `Footer.jsx` — links condicionales: si logueado muestra "Ir al panel", si no muestra "Acceso alumnos" / "Crear cuenta"
- `ProgramasManager.jsx` — botón "Ver módulos" (BookOpen) + link "Volver al panel"
- `UsersManager.jsx` — link "Volver al panel"
- `OrdersManager.jsx` — link "Volver al panel"
- `CoursesManager.jsx` — link "Volver al panel"

**Fase 2 — Subject como nivel intermedio (6 archivos)**

- `schema.prisma` — nuevo modelo `Subject`, relación `subjects` en `Program`, campo opcional `subjectId` en `Module`
- `migration.sql` — migración aditiva: crea tabla `Subject`, agrega `subjectId` nullable a `Module`
- `subjects.service.js` — CRUD completo con validación de ownership (docente solo gestiona sus programas), soft-delete cuando hay módulos asociados, endpoint para asignar módulo a materia
- `subjects.controller.js` — handlers HTTP para todos los endpoints
- `subjects.routes.js` — 6 rutas: GET/POST por programa, GET/PUT/DELETE por ID, POST para asignar módulo
- `app.js` — registro de `subjectsRoutes`

**Frontend Fase 2 (2 archivos)**

- `ProgramaManager.jsx` — sección de materias con acordeones, formulario crear/editar materia, botón "+ Asignar materia" inline por módulo suelto, `ModuloFila` extraído como sub-componente
- `ProgramaPage.jsx` — vista agrupada por materia para el alumno (con fallback a lista flat si no hay materias), contador de completados por materia

**Migración aplicada en DB local**

- `npx prisma migrate deploy` ejecutado correctamente
- `npx prisma generate` ejecutado — cliente actualizado a v5.22.0

---

## 🐞 Problemas / Bugs encontrados

- **Bug 1:** Al crear módulo como borrador, el docente no lo veía en el reload → Solución: invertir el orden `cerrarForm()` → `await cargarDatos()` en `guardar()`. Resuelto ✅
- **Bug 2:** Admin podía acceder a `/docente/programas/:id` manualmente y veía botones de acción → Solución: ruta restringida a `['DOCENTE']`; nueva ruta `/admin/programas/:id` con prop `readOnly`. Resuelto ✅
- **Bug 3:** URL malformada `/admin/docente/programas/1` al navegar desde admin → Causa: `ProgramasManager` no tenía botón de navegación a módulos. Solución: botón BookOpen con `to={/admin/programas/${prog.id}}`. Resuelto ✅
- **Bug 4:** Footer mostraba "Acceso alumnos" y "Crear cuenta" a usuarios ya logueados → Solución: links condicionales con `useAuth()`. Resuelto ✅
- **Bug 5:** Cursos no visibles sin login (falsa alarma) → No era bug de código — no había cursos publicados en la DB de dev. Confirmado ✅
- **Bug 6:** `npx prisma validate` falla en el sandbox → Causa: el sandbox no tiene acceso a `binaries.prisma.sh`. La migración se generó manualmente como SQL y se aplicó directamente con `migrate deploy`. Resuelto con workaround ✅

---

## 🔄 Decisiones tomadas

- Fase 2 implementada como **migración aditiva**: `subjectId` en `Module` es nullable para no romper módulos existentes. Los módulos legacy siguen funcionando con `subjectId = null`.
- `deleteSubject` hace **soft-delete** (desactiva) si la materia tiene módulos asociados, para no generar huérfanos.
- `ProgramaManager` mantiene compatibilidad total con el flujo anterior — si no hay materias creadas, el comportamiento es idéntico al original.
- `ProgramaPage` del alumno usa **renderizado condicional**: vista agrupada si hay materias, vista flat si no. Sin regresión para programas sin estructura de materias.
- La actualización de Prisma de v5.22.0 → v7.8.0 se posterga (major version, requiere revisión del guía de migración oficial).

---

## 📌 Próximos pasos para mañana

1. **Testing Fase 2** — flujo completo: crear materia → asignar módulos → verificar vista alumno agrupada
2. **Fixes de seguridad** — `helmet`, rate limiting en `/auth/login` y `/auth/register`, rotar credenciales del seed
3. **Drag & drop** — reordenamiento de módulos con `@dnd-kit/core` en `ProgramaManager`
4. **Endpoint de reorder** — `PUT /programs/:id/modules/reorder` para batch update de `orden`
5. **Fase 3 (evaluación)** — decidir si unificar `Module` y `CourseModule` en `ContentItem`

---

## ⛔ Bloqueadores

- Ninguno activo. La migración de Prisma a v7 es opcional y no bloquea nada del MVP.

---

## 📝 Notas adicionales / Ideas

- El cliente ya pidió ciclos lectivos (`fechaInicio`/`fechaFin` en `Program`) — agregarlo en el próximo sprint como campos opcionales post-MVP. Ya están contemplados en el schema propuesto.
- Considerar agregar `tiempoEstimadoMin` en `Module` como campo opcional — mejora la retención del alumno (estándar EdTech).
- El alias de transferencia `UNALOME.INSTITUTO` está hardcodeado en `CheckoutPage` — moverlo a variable de entorno `TRANSFERENCIA_ALIAS` antes del deploy de producción.
- WebSockets / SSE pendiente para `ChatPage` — el backend REST actual no escala para mensajería en tiempo real.
- MercadoPago Checkout Pro es el primer feature recomendado post-lanzamiento (el flujo manual de órdenes no escala más de 10-15/semana).