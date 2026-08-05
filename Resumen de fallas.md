Cambios realizados a ver
### 🔄 Propuesta de Modelo Recomendado (Jerarquía + Prisma)

La propuesta contempla introducir `Subject` (materia) como nivel intermedio sin romper el sistema actual en un paso, y unificar `Module` + `CourseModule` en un modelo `ContentItem` genérico.

#### Jerarquía propuesta

```
Program (Nivel 1)
  └── Subject / Materia (Nivel 2) ← NUEVO
        └── Module / Unidad (Nivel 3) ← renombrar semánticamente
              └── ContentItem (Nivel 4) ← NUEVO (unifica Module+CourseModule actuales)
                    ├── tipo: VIDEO | PDF | LECTURA | TAREA | QUIZ | FORO
                    └── Submission / ModuleProgress / QuizAttempt
```

#### Prisma Schema recomendado

prisma

```prisma
// NIVEL 1 — sin cambios estructurales
model Program {
  id          Int      @id @default(autoincrement())
  nombre      String
  descripcion String?
  imagen      String?
  docenteId   Int
  docente     User     @relation("DocentePrograms", fields: [docenteId], references: [id])
  activo      Boolean  @default(true)
  fechaInicio DateTime? // post-MVP: ciclos lectivos
  fechaFin    DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  subjects      Subject[]       // ← NUEVO: materias dentro del programa
  enrollments   Enrollment[]
  announcements Announcement[]
}

// NIVEL 2 — NUEVO
model Subject {
  id          Int      @id @default(autoincrement())
  nombre      String
  descripcion String?
  orden       Int      @default(0)
  programId   Int
  program     Program  @relation(fields: [programId], references: [id])
  activo      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  modules LearningModule[]
}

// NIVEL 3 — renombrado (Module actual)
model LearningModule {
  id          Int      @id @default(autoincrement())
  titulo      String
  descripcion String?
  orden       Int      @default(0)
  subjectId   Int
  subject     Subject  @relation(fields: [subjectId], references: [id])
  publicado   Boolean  @default(false)
  // Prerrequisito: moduleId que hay que completar antes de acceder a éste
  prereqId    Int?
  prereq      LearningModule? @relation("ModulePrereqs", fields: [prereqId], references: [id])
  blockedBy   LearningModule[] @relation("ModulePrereqs")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  contentItems ContentItem[]
}

// NIVEL 4 — unifica Module + CourseModule actuales
enum ContentItemType {
  VIDEO
  PDF
  LECTURA
  TAREA
  QUIZ
}

model ContentItem {
  id          Int             @id @default(autoincrement())
  titulo      String
  descripcion String?
  tipo        ContentItemType
  videoUrl    String?         // Para VIDEO
  contenido   String?         // Para LECTURA / PDF URL / instrucciones de TAREA
  orden       Int             @default(0)
  moduleId    Int
  module      LearningModule  @relation(fields: [moduleId], references: [id])
  publicado   Boolean         @default(false)
  // Campos post-MVP
  tiempoEstimadoMin Int?      // tiempo estimado de completado
  fechaVencimiento  DateTime? // deadline para TAREAs
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  submissions     Submission[]
  contentProgress ContentProgress[]
}

// Progreso granular (reemplaza ModuleProgress actual)
model ContentProgress {
  id            Int         @id @default(autoincrement())
  alumnoId      Int
  alumno        User        @relation(fields: [alumnoId], references: [id])
  contentItemId Int
  contentItem   ContentItem @relation(fields: [contentItemId], references: [id])
  visto         Boolean     @default(false)
  completadoAt  DateTime?   // cuándo se completó
  createdAt     DateTime    @default(now())

  @@unique([alumnoId, contentItemId])
}

// Submission — apunta a ContentItem en lugar de Module
model Submission {
  id            Int           @id @default(autoincrement())
  alumnoId      Int
  alumno        User          @relation(fields: [alumnoId], references: [id])
  contentItemId Int
  contentItem   ContentItem   @relation(fields: [contentItemId], references: [id])
  contenido     String?
  archivoUrl    String?
  estado        EstadoEntrega @default(PENDIENTE)
  calificacion  Float?
  feedback      String?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  @@unique([alumnoId, contentItemId])
}
```

#### Cómo implementar progresión y prerrequisitos

El campo `prereqId` en `LearningModule` permite definir qué módulo hay que completar antes de acceder a uno dado. En el service de `getContentItems`, antes de devolver el contenido, se verifica si el alumno completó el módulo prerrequisito:

js

```js
// En modules.service.js
const puedoAcceder = async (moduleId, alumnoId) => {
  const modulo = await prisma.learningModule.findUnique({
    where: { id: moduleId },
    include: { prereq: true }
  })
  if (!modulo.prereqId) return true // Sin prerrequisito → libre acceso

  // ¿Completó todos los ContentItems del módulo prereq?
  const items = await prisma.contentItem.findMany({
    where: { moduleId: modulo.prereqId, publicado: true }
  })
  const completados = await prisma.contentProgress.count({
    where: { alumnoId, contentItemId: { in: items.map(i => i.id) }, visto: true }
  })
  return completados === items.length
}
```

El cálculo de progreso se puede hacer en cascada: `% item → % módulo → % materia → % programa`.

---

### 🛠️ Plan de Acción / Migración

El plan tiene tres fases para no romper el MVP en producción.

#### Fase 1 — Fixes inmediatos (esta semana, sin cambios de schema)

Primero, el bug de recarga de módulos en el panel del docente. En `getProgramById`, la query de módulos es `where: rol === 'ALUMNO' ? { publicado: true } : {}` — pero está aplicada dentro del bloque `include` de manera incorrecta. La corrección es explícita:

js

```js
// En programs.service.js → getProgramById
modules: {
  where: rol === 'ALUMNO' ? { publicado: true } : {},  // ← esto ya existe
  orderBy: { orden: 'asc' },
},
```

El problema real es que el frontend del docente llama a `GET /programs/:id` (que pasa `rol: 'DOCENTE'`) pero después de crear un módulo hace `cargarDatos()` que debería traer el módulo nuevo. Revisando `ProgramaManager.jsx`, el `cargarDatos()` llama a `api.get('/programs/:programId')` y extrae `data.programa.modules`. El bug es que la ruta `GET /programs/:id` devuelve bien todos los módulos para DOCENTE, pero el `await cargarDatos()` después de crear está siendo llamado antes de que el servidor confirme la creación. Agregar un `await` explícito antes del reload, o hacer el reload después del cierre del form, resuelve el problema.

Segundo, limpiar las rutas del router del frontend: el admin no debería poder acceder a `/docente/programas/:id`. Crear una ruta `/admin/programas/:id/modulos` con su propio componente, o restringir `ProgramaManager` a solo DOCENTE.

Tercero, arreglar el footer: los links "Acceso Alumnos" y "Crear cuenta" deben redirigir a `/alumno` y `/registro` respectivamente cuando el usuario ya está logueado, o directamente ocultarse.

#### Fase 2 — Nivel intermedio `Subject` (próximas 2 semanas)

Agregar el modelo `Subject` como nivel intermedio entre `Program` y `Module` sin eliminar nada. La migración es aditiva: crear `subjects` table, crear un subject default por programa existente, y migrar todos los `Module.programId` a `Module.subjectId`. Los endpoints existentes pueden mantenerse en backwards-compatible mientras se construye la nueva UI.

La migración SQL es directa:

sql

```sql
-- 1. Crear tabla subjects
-- 2. Por cada program, insertar un subject "General" con orden 0
INSERT INTO subjects (nombre, orden, programId, createdAt, updatedAt)
SELECT 'General', 0, id, NOW(), NOW() FROM programs;

-- 3. Agregar columna subjectId a modules
ALTER TABLE modules ADD COLUMN subjectId INT;
UPDATE modules SET subjectId = (
  SELECT id FROM subjects WHERE programId = modules.programId LIMIT 1
);
ALTER TABLE modules DROP COLUMN programId;
```

#### Fase 3 — `ContentItem` y unificación (post-MVP, mes 2)

Migrar `Module` → `ContentItem` y unificar con `CourseModule`. Esto implica crear la tabla `learning_modules` como contenedores de `content_items`, y migrar los datos. Es la refactorización más grande y debe hacerse cuando el cliente confirme la estructura final de los programas.

#### Mejoras de seguridad adicionales

Agregar `helmet` al Express app para headers de seguridad. Implementar rate limiting en `POST /auth/login` y `POST /auth/register` (protección contra brute force). Validar que el `archivoUrl` en submissions solo apunta a archivos del propio servidor, no a URLs arbitrarias. Rotar el `JWT_SECRET` periódicamente y agregar refresh tokens para sesiones largas.

---

### 💡 Recomendaciones Adicionales (Seguridad, UX, Accesibilidad)

**UX para el docente:** El ícono `GripVertical` en `ProgramaManager.jsx` está importado pero sin funcionalidad. Implementar drag & drop con `@dnd-kit/core` (3KB gzipped, sin deps) para reordenamiento de módulos daría un salto de calidad enorme. El endpoint `PUT /modules/:id` ya acepta `orden` como campo, así que solo falta el frontend y un endpoint para actualizar el orden en batch (`PUT /programs/:id/modules/reorder`).

**UX para el alumno:** Agregar "tiempo estimado de lectura/visualización" por módulo (incluso hardcodeado al principio) es una de las mejores prácticas de retención en EdTech — los alumnos completan más cuando saben cuánto tiempo requiere cada ítem. También considerar un indicador de "siguiente módulo" al final de cada `ModuloPage` en lugar de obligar al alumno a volver al listado.

**Accessibilidad:** Los formularios en `ProgramaManager.jsx` usan `<input>` sin `<label>` asociado (`htmlFor`). Agregar labels accesibles es un cambio de 5 minutos con impacto real para lectores de pantalla. Los badges de estado (`APROBADO`, `RECHAZADO`, `PENDIENTE`) dependen solo del color — agregar iconos o texto complementario los hace accesibles para usuarios con daltonismo.

**Escabilidad del sistema de archivos:** Las submissions se guardan en `backend/uploads/submissions/` en disco local. Esto no escala en producción (Heroku, Railway, Fly.io tienen filesystems efímeros). Cloudinary ya está mencionado como pendiente — es la prioridad correcta. Mientras tanto, asegurarse de que el `MAX_FILE_SIZE` en `.env` esté configurado (sin él el default es 10MB por código, lo cual es correcto pero no está documentado).

**Alias de transferencia:** Mover `UNALOME.INSTITUTO` a una variable de entorno `TRANSFERENCIA_ALIAS` antes del primer deploy de producción. El cliente cambiará ese alias eventualmente y no debería requerir un redeploy.

**ChatPage pendiente:** El backend de chat está completo (`Chat`, `ChatParticipant`, `Message` con `leido`, `senderId`, `receiverId`). Al construir el frontend, considerar usar `socket.io` o SSE (Server-Sent Events) para mensajes en tiempo real — el polling HTTP cada N segundos no escala bien y da una UX mala. El backend actual es REST puro, lo que requeriría agregar un servidor WebSocket.

**Post-MVP crítico:** El sistema de pagos actual (transferencia bancaria + confirmación manual por admin) es el cuello de botella de escala. Integrar MercadoPago Checkout Pro para órdenes automáticas debería ser el primer feature post-lanzamiento — el flujo manual no escala más allá de 10-15 órdenes por semana sin volverse inmanejable.

En síntesis: Unalome tiene una base técnica sólida y código de buena calidad. El MVP puede lanzarse con los fixes de la Fase 1. La evolución natural es agregar `Subject` como nivel intermedio (Fase 2), lo que abre la puerta a la experiencia de aprendizaje estructurada que el cliente ya está pidiendo, sin tirar nada de lo que está construido.


SEGURIDAD


### 🔍 Análisis de Lógica y Flujo

**Cosas bien implementadas:**

- RBAC en la mayoría de endpoints con middlewares encadenados correctamente
- `select` explícito en Prisma → nunca devuelve `password`
- bcrypt con 10 rounds, mensajes genéricos de error en login (anti-enumeración)
- `@@unique` en Prisma para evitar duplicados de enrollment/submission/order
- Soft-delete en usuarios y programas con alumnos activos
- Validación de enrollment antes de permitir entrega de tareas

**Bugs de lógica encontrados:**

`deleteProgram` tiene una **cascada rota**: cuando el programa tiene 0 alumnos, llama `prisma.module.deleteMany()` pero si esos módulos tienen `ModuleProgress` (alumnos que los vieron antes de ser desinscriptos), falla con el mismo error RESTRICT de PostgreSQL que ya vimos con `deleteModule`.

`createOrder` no restringe rol por ruta: `router.post('/', ordersController.create)` no tiene `soloAlumno`. Un docente o admin autenticado puede crear órdenes de compra, lo que puede contaminar el historial de transacciones.

El progreso del alumno es **completamente auto-reportado**: `POST /api/modules/:id/viewed` marca cualquier módulo como visto con solo llamar el endpoint, sin verificar tiempo mínimo de visualización. Un alumno puede completar el 100% del programa en segundos sin ver nada.

`updateModule` permite cambiar el tipo de módulo (ej: VIDEO → TAREA) sin limpiar el contenido anterior ni validar que el nuevo tipo tenga su campo obligatorio, generando módulos en estado inconsistente.

`requestCertificate` no verifica que el programa esté activo (`activo: true`). Un alumno podría solicitar certificado de un programa desactivado.

---

### 🚨 Vulnerabilidades de Seguridad

#### 🔴 CRÍTICA — `.env` real commiteado en el repositorio

El archivo `.env` está **incluido en el zip del proyecto** con credenciales reales de producción:

```
DATABASE_URL=postgresql://postgres:francho123321@localhost:5432/unalome_db
JWT_SECRET=unalome_dev_secret_muy_largo_cambiar_en_produccion_2024
```

La presencia de `bfg.jar` (BFG Repo Cleaner, 15MB) en la raíz del proyecto indica que **ya hubo un intento de limpiar secretos del historial de git**. Si no se completó correctamente, la contraseña puede seguir en el historial.

**Recomendación:** Rotar inmediatamente la contraseña de PostgreSQL y el JWT secret. Verificar con `git log --all --full-history -- .env` que no está en el historial. Agregar `backend/.env` explícitamente al `.gitignore` a nivel de subcarpeta. Usar variables de entorno del servidor en producción (Hostinger variables de entorno, Railway env vars, etc.) nunca archivos `.env` deployados.

---

#### 🔴 CRÍTICA — Archivos de alumnos accesibles sin autenticación

js

```js
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')))
```

`/uploads/submissions/` es público y sin autenticación. Cualquier persona en internet que conozca (o adivine) la URL puede leer las entregas de los alumnos. Los nombres de archivo son **predecibles**:

```
submission_${Date.now()}_${req.usuario.id}.pdf
```

Con timestamp aproximado + ID incremental, se pueden enumerar entregas por fuerza bruta. Esto ya es un problema real: el archivo `submission_1782276809636_3.txt` encontrado en el proyecto contiene **una conversación privada de WhatsApp** con nombres reales de personas.

**Recomendación:** Nunca servir uploads con `express.static`. Crear un endpoint autenticado `GET /api/submissions/:id/file` que verifique que el solicitante es el alumno dueño, el docente del programa, o un admin, y luego use `res.sendFile()`. Mientras tanto, como parche rápido, proteger la ruta estática con el middleware `verificarToken`.

---

#### 🔴 CRÍTICA — Sin rate limiting en ningún endpoint

No hay `express-rate-limit` ni ningún mecanismo de throttling. Los endpoints de auth (`/api/auth/login`, `/api/auth/register`) son completamente abiertos a ataques de fuerza bruta y credential stuffing. Con 7 días de validez del JWT, un atacante con acceso a credenciales tiene una ventana enorme.

**Recomendación:**

js

```js
//import rateLimit from 'express-rate-limit'

//const loginLimiter = rateLimit({
//  windowMs: 15 * 60 * 1000, // 15 minutos
//  max: 10,
//  message: { error: 'Demasiados intentos. Esperá 15 minutos.' },
//  standardHeaders: true,
//  legacyHeaders: false,
//})

router.post('/login', loginLimiter, validarLogin, login)
```

---

#### 🔴 CRÍTICA — MIME type spoofing en uploads

js

```js
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'image/jpeg', ...]
  if (allowedTypes.includes(file.mimetype)) { cb(null, true) }
}
```

`file.mimetype` viene del header `Content-Type` del multipart enviado por el cliente y **puede ser manipulado**. Un atacante puede renombrar `malware.php` a `tarea.pdf`, cambiar el Content-Type a `application/pdf`, y multer lo aceptará. Si el servidor donde corre Node tiene PHP habilitado (Hostinger shared hosting frecuentemente lo tiene), un archivo `.php` subido y accesible via `/uploads/` se ejecutaría como código.

**Recomendación:** Usar `file-type` para detectar el tipo real por magic bytes:

js

```js
import { fileTypeFromBuffer } from 'file-type'

// En el controller, después de recibir el archivo:
const buffer = fs.readFileSync(req.file.path)
const type = await fileTypeFromBuffer(buffer)
if (!['pdf', 'jpg', 'png', 'docx'].includes(type?.ext)) {
  fs.unlinkSync(req.file.path) // borrar el archivo
  return res.status(400).json({ error: 'Tipo de archivo no permitido.' })
}
```

Además, nunca guardar el archivo con la extensión original, usar siempre una extensión fija (`.bin`) y servirlo con el Content-Type correcto desde el endpoint autenticado.

---

#### 🟠 ALTA — IDOR en Chat: cualquier usuario puede chatear con cualquiera

js

```js
router.get('/with/:userId', chatController.getOrCreate)
```

`getOrCreateChat` no verifica ninguna relación educativa entre los participantes. Un alumno puede abrir chat con el ID de otro alumno, con un admin, o con cualquier usuario de la plataforma simplemente pasando su ID en la URL. También permite **enumerar usuarios válidos**: si el ID existe, se crea un chat; si no, error 404.

**Recomendación:** Agregar verificación de relación educativa en el service:

js

```js
// Solo puede chatear con su docente (verifica enrollment compartido)
// o con admin
const relacion = await prisma.enrollment.findFirst({
  where: {
    alumnoId: userId1,
    program: { docenteId: userId2 }
  }
})
if (!relacion && rolSolicitante !== 'ADMIN') {
  throw new Error('Solo podés chatear con el docente de tu programa.')
}
```

---

#### 🟠 ALTA — JWT sin invalidación (logout inseguro)

El logout solo borra el `localStorage` del cliente. El token JWT sigue siendo válido en el servidor por 7 días. Si un token fue robado (XSS, red insegura, dispositivo compartido), el atacante tiene acceso durante toda la vida del token sin que el usuario pueda invalidarlo.

**Recomendación a corto plazo:** Reducir `JWT_EXPIRES_IN` a `1d` o `2h`. A largo plazo, implementar refresh tokens + token blacklist en Redis o en la DB.

---

#### 🟠 ALTA — Sin headers de seguridad (sin Helmet.js)

No hay `helmet`, no hay `Content-Security-Policy`, no hay `X-Frame-Options`, `X-Content-Type-Options`, ni `Strict-Transport-Security`. La app es vulnerable a clickjacking, MIME sniffing y otros ataques client-side.

**Recomendación:** Una sola línea en `app.js`:

js

```js
import helmet from 'helmet'
app.use(helmet())
```

---

#### 🟠 ALTA — Credenciales de seed conocidas públicamente

`seed.js` está commiteado con `Admin1234`, `Docente1234`, `Alumno1234`. Si el seed se corre en producción y no se cambian las contraseñas, cualquiera que haya visto este código (o este chat) tiene acceso de admin a la plataforma.

**Recomendación:** El seed debería leer las credenciales de `.env`:

js

```js
const adminPassword = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || crypto.randomUUID(), 10)
```

Y siempre cambiar contraseñas manualmente después del primer deploy.

---

#### 🟡 MEDIA — `calificacion` sin validación de rango

js

```js
calificacion: calificacion ? parseFloat(calificacion) : null
```

Un docente puede poner `calificacion: -999` o `calificacion: 9999` o incluso `calificacion: "abc"` (parseFloat devuelve NaN). No hay validación mínima/máxima.

**Recomendación:**

js

```js
body('calificacion')
  .optional()
  .isFloat({ min: 0, max: 10 })
  .withMessage('La calificación debe estar entre 0 y 10.')
```

---

#### 🟡 MEDIA — `limit: '10mb'` en express.json() — vector de DoS

js

```js
app.use(express.json({ limit: '10mb' }))
```

Sin rate limiting, cualquiera puede enviar requests de 10MB repetidamente para saturar la memoria y la CPU del servidor.

**Recomendación:** Bajar el límite a `100kb` para endpoints JSON normales. Solo el endpoint de uploads legítimamente necesita límites grandes, y eso lo maneja Multer separadamente.

---

#### 🟡 MEDIA — Stack traces expuestos si NODE_ENV no está configurado

js

```js
...(process.env.NODE_ENV === 'development' && { stack: err.stack })
```

Si en producción `NODE_ENV` no está seteado (o se setea a un valor distinto de `'production'`), los stack traces con paths internos del servidor son visibles en las respuestas de error.

**Recomendación:** Invertir la lógica: solo mostrar stack en development explícito, bloquear en cualquier otro caso.

---

#### 🟡 MEDIA — Sin paginación en endpoints de listado

`getAllUsers`, `getAllOrders`, `getMyChats`, `getMySubmissions` devuelven todos los registros. Con una base de datos grande, esto puede causar timeouts y DoS por memoria.

**Recomendación:** Agregar `skip`/`take` a todos los listados del admin con un máximo configurable (`take: Math.min(limit, 100)`).

---

#### 🟢 BAJA — Token JWT en localStorage (riesgo XSS)

`localStorage` es accesible por cualquier JavaScript que corra en la página. Si hay XSS (inyección de script de terceros, extensiones del navegador maliciosas, etc.), el token puede ser robado.

**Recomendación a largo plazo:** Migrar a cookies `httpOnly` + `SameSite=Strict` para el token. Para el MVP actual, es aceptable mientras no haya contenido de terceros en el frontend.

---

#### 🟢 BAJA — `rol` expuesto en el error 403

js

```js
res.status(403).json({ error: '...', rolActual: rolUsuario, rolesRequeridos: rolesPermitidos })
```

Devuelve el rol del usuario en la respuesta de error, lo que facilita el reconocimiento del sistema a un atacante.

---

### 🎨 UX/UI Issues Educativas

El diseño visual es consistente y profesional. Los problemas son de flujo educativo:

No hay botón "Siguiente módulo" en `ModuloPage`. El alumno tiene que volver al listado del programa para navegar entre módulos, rompiendo el flujo de aprendizaje que debería ser lineal y fluido.

El botón "Marcar como visto" en videos está debajo del iframe. Si el video es largo, el alumno tiene que hacer scroll hacia abajo para encontrarlo, y en mobile puede ser confuso.

El Dashboard del alumno no muestra el estado de sus entregas recientes sin entrar a cada módulo. Una notificación inline ("Tu tarea X fue aprobada") mejoraría mucho la retención.

`CartPage` y `CheckoutPage` no tienen protección contra doble submit. Un click rápido o doble tap en mobile puede crear múltiples órdenes (el backend tiene `@@unique` como salvaguarda, pero la experiencia es mala).

No hay página de error 401/403 con contexto educativo. El `Navigate to="/unauthorized"` en el router apunta a una ruta que no existe, terminando en "Página en construcción".

---

### ♿ Problemas de Accesibilidad

Botones de acción (editar, eliminar, activar) en las tablas de admin solo tienen íconos de lucide-react sin `aria-label`. Los lectores de pantalla dirán "button" sin contexto.

jsx

```jsx
// Mal
<button onClick={abrirEditar}><Pencil size={16} /></button>

// Bien
<button onClick={abrirEditar} aria-label={`Editar usuario ${u.nombre} ${u.apellido}`}>
  <Pencil size={16} />
</button>
```

Los modales no tienen `role="dialog"`, `aria-modal="true"`, ni focus trap. Cuando se abren, el foco del teclado permanece en el fondo, haciendo el modal inaccesible por teclado.

El `<div onClick={() => document.getElementById('fileInput').click()}>` en `ModuloPage` para el upload de archivos no es accesible por teclado. Debería ser un `<label htmlFor="fileInput">`.

El estado de módulos (publicado/borrador, visto/no visto) usa solo color como diferenciador. Usuarios con daltonismo no pueden distinguirlos sin texto adicional.

Los iframes de YouTube necesitan `title` descriptivo. `ModuloPage` lo tiene (`title={modulo.titulo}`), bien. Pero falta `allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"` para cumplir con las políticas de iframe modernas.

No hay `<main>`, `<nav>`, `<header>` ni landmarks semánticos en el layout. El Navbar y Footer son `<div>`, no `<nav>` y `<footer>`.

---

### 🧪 Plan de Testing Recomendado

**Backend — Unit Tests (Jest + Supertest)**

js

```js
// auth.service.test.js
describe('loginService', () => {
  it('devuelve token con credenciales válidas')
  it('rechaza contraseña incorrecta con mensaje genérico')
  it('rechaza usuario desactivado con 403')
  it('no revela si el email existe o no')
})

// submissions.service.test.js
describe('createSubmission', () => {
  it('rechaza entrega si alumno no está inscripto')
  it('rechaza entrega en módulo no-TAREA')
  it('no permite re-entrega de tarea aprobada')
  it('acepta actualización de tarea rechazada')
})

// certificates.service.test.js
describe('requestCertificate', () => {
  it('requiere 100% de completado')
  it('rechaza si el programa está inactivo') // BUG ACTUAL
  it('no permite duplicados')
})
```

**Backend — Tests de Seguridad**

js

```js
// security.test.js
describe('Rate limiting', () => {
  it('bloquea después de 10 intentos de login fallidos en 15 min') // FALLA HOY
})

describe('File upload security', () => {
  it('rechaza archivo .php con mimetype application/pdf') // FALLA HOY
  it('rechaza archivo ejecutable disfrazado de imagen')
})

describe('Authorization', () => {
  it('alumno no puede acceder a /api/users (403)')
  it('alumno no puede leer submission de otro alumno')
  it('docente no puede revisar entrega de otro docente')
  it('admin no puede eliminar módulo individual (403)') // YA IMPLEMENTADO
  it('endpoint /uploads sin auth devuelve 401') // FALLA HOY
})

describe('IDOR Chat', () => {
  it('alumno no puede crear chat con otro alumno sin relación') // FALLA HOY
  it('alumno no puede enumerar usuarios por ID en chat') // FALLA HOY
})
```

**Frontend — Tests (React Testing Library)**

js

```js
// ProtectedRoute.test.jsx
it('redirige a /login si no hay token')
it('redirige a /unauthorized si el rol no coincide')
it('no redirige si el rol es correcto')

// CartPage.test.jsx
it('no permite doble submit en checkout')
it('muestra spinner mientras procesa')
it('carrito persiste entre navegaciones')
```

**E2E — Playwright**

js

```js
// flujo-alumno.spec.ts
test('flujo completo: registro → ver programa → entregar tarea → ver feedback', async () => {
  await page.goto('/registro')
  // ...registro
  await page.goto('/alumno')
  // ...navegar a módulo
  // ...entregar tarea
  // ...verificar estado PENDIENTE
})

// flujo-docente.spec.ts
test('docente puede aprobar entrega y alumno ve el feedback', async () => {
  // ...login docente
  // ...revisar entrega
  // ...login alumno
  // ...verificar feedback visible
})

// seguridad.spec.ts
test('alumno no puede acceder a /admin directamente', async () => {
  await loginAs('alumno')
  await page.goto('/admin')
  expect(page.url()).not.toContain('/admin')
})
```

**Herramientas recomendadas:**

- **OWASP ZAP**: escaneo automatizado de la API
- **Burp Suite Community**: para testear MIME spoofing y IDOR manualmente
- **Axe DevTools** (extensión Chrome): accesibilidad automática
- **Prisma Studio**: verificar integridad de datos post-tests
- **k6**: load testing para detectar DoS por falta de rate limiting

---

### 💡 Mejores Prácticas y Recomendaciones Específicas para este Stack

**Orden de prioridad para antes del primer deploy:**

Primero: rotar todas las credenciales del `.env` comprometido y nunca commitear `.env` con valores reales. Verificar el historial de git y si hay secretos, usar `git filter-repo` (más moderno que BFG) para limpiarlos.

Segundo: agregar `helmet()` y `express-rate-limit` en `app.js`. Son dos líneas y eliminan una clase entera de vulnerabilidades.

Tercero: proteger el endpoint `/uploads` con autenticación. Mover los archivos de submissions a una ruta no pública o agregar middleware de auth.

Cuarto: validar MIME real de archivos con `file-type` en el controller de submissions.

Quinto: agregar verificación de relación educativa en `getOrCreateChat`.

**Para el futuro inmediato:**

Prisma tiene soporte para `onDelete: Cascade` en el schema. Configurarlo en `ModuleProgress` y `Submission` → `Module` evitaría todos los errores de FK de forma declarativa, sin necesidad de deleteMany manuales:

prisma

```prisma
model ModuleProgress {
  module   Module  @relation(fields: [moduleId], references: [id], onDelete: Cascade)
}
```

El transporter de Nodemailer se crea **por cada módulo que lo necesita** (submissions, orders, certificates). Esto abre múltiples conexiones SMTP. Crear un único helper `mailer.js` exportado como singleton.

El carrito en Zustand no persiste entre sesiones (se pierde al cerrar la pestaña). Para UX educativa, considerar `zustand/middleware/persist` con localStorage para que el alumno no pierda lo que tenía en el carrito.



