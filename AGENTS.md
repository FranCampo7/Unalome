# AGENTS.md — Unalome (Plataforma Educativa)

## Stack

| Capa | Tecnologías |
|------|------------|
| **Frontend** | React 18 + Vite 5, Zustand, Axios, React Router 6, Lucide Icons, CSS (Montserrat + Inter) |
| **Backend**  | Node.js + Express (ESM), Prisma + PostgreSQL, JWT, Multer, Nodemailer (Cloudinary está en las dependencias, pero sin integrar) |

Pruebas funcionales de la API en `tests/` (`node tests/seed-full.js` y `node tests/api-test.mjs`, con el backend corriendo). No linter, no typecheck, no CI/CD.

## Comandos exactos

```bash
# Backend
cd backend; cp .env.example .env; npm install; npx prisma migrate dev; npm run dev
npm run start          # producción
npm run db:generate    # regenerar Prisma client tras schema change
npm run db:seed        # ejecutar prisma/seed.js

# Frontend
cd frontend; npm install; npm run dev
npm run build          # vite build → dist/
npm run preview        # vite preview
```

Servidor backend en `http://localhost:3001`, frontend en `http://localhost:5173`.

## Arquitectura

- **Backend** `backend/server.js` → `backend/src/app.js` → módulos en `src/modules/<name>/` (routes, controller, service). Prisma singleton via `src/config/db.js`.
- **Frontend** `frontend/src/main.jsx` → `App.jsx` → `router/AppRouter.jsx`. Vite proxy mapea `/api` → `localhost:3001`. JWT se guarda como `unalome_token` en localStorage, usuario como `unalome_user`. Carrito con Zustand en `store/cartStore.js`.
- **Roles**: ADMIN, DOCENTE, ALUMNO. Middleware: `auth.middleware.js` (JWT), `role.middleware.js` (`verificarRol`, `soloAdmin`, `soloDocente`, `adminODocente`).

## Rutas API (backend)

| Prefix | Módulo |
|--------|--------|
| `/api/auth` | Auth |
| `/api/users` | Users |
| `/api/programs` | Programs |
| `/api` (programs/:id/modules) | Modules |
| `/api/submissions` | Submissions |
| `/api/courses` | Courses |
| `/api/orders` | Orders |
| `/api/announcements` | Announcements |
| `/api` (programs/:id/subjects) | Subjects |
| `/api/chat` | Chat |
| `/api/certificates` | Certificates |

## Quirks

- **Migraciones de Prisma**: se versionan en `backend/prisma/migrations/`. La regla `prisma/migrations/*/` del `.gitignore` no las alcanza, porque apunta a la raíz del repo: commitear cada migración nueva.
- **`/uploads` sirve archivos estáticos** para submissions de alumnos. Vite proxy también mapea `/uploads` → `localhost:3001` en dev.
- **Seguridad**: `helmet()` + rate limiting global (100 req/15min) + rate limit específico en auth (10 intentos/15min).
- **Email**: singleton en `backend/src/config/email.js`. Todos los servicios importan `enviarEmail` de ahí.
- No hay `.env` en el repo (está en `.gitignore`). Usar `.env.example` como template.
- No hay linter/formateador configurado — el código usa 4 espacios como indentación.
- Docs de desarrollo diario en `docs/dailys/`.
