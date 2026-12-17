# Unalome - Plataforma Educativa

![Status](https://img.shields.io/badge/Estado-En%20Desarrollo-FFD700?style=for-the-badge)
![Tech](https://img.shields.io/badge/Full%20Stack-Node.js%20%2B%20React-61DAFB?style=for-the-badge)

**Plataforma web completa** para el **Instituto Unalome** (Río Tercero, Córdoba). Combina cursos online, programas de ingreso universitario y aula virtual.

---

## ✨ Características Principales

- **Autenticación y roles**: Alumno, Docente y Admin
- **Gestión de Programas**: Creación y organización modular de contenidos
- **Sistema de Tareas**: Entregas por alumnos y revisión por docentes
- **Chat 1:1** entre alumno y docente
- **Progreso por programa** y solicitud de certificado al completarlo
- **Carrito de compras** y gestión de órdenes
- **Integraciones**: Nodemailer (emails)
- **Diseño**: Moderno, responsive y amigable

---

## 🛠 Tecnologías Utilizadas

| Capa         | Tecnologías                              |
|--------------|------------------------------------------|
| **Frontend** | React + Vite, Zustand, Axios, Lucide Icons |
| **Backend**  | Node.js, Express, Prisma, PostgreSQL, JWT |
| **Otros**    | Nodemailer, Multer                       |

---

## 📁 Estructura del Proyecto

```bash
Unalome/
├── backend/                 # API REST + lógica del servidor
├── frontend/                # Aplicación React
├── docs/
│   └── dailys/              # Registro diario de desarrollo
├── .gitignore
└── README.md
```

# 🚀 Cómo Ejecutar Localmente

## Requisitos previos

- **Node.js 18+** y npm
- **PostgreSQL** corriendo y accesible (el proyecto usa Prisma con `provider = "postgresql"` en `backend/prisma/schema.prisma` — no hay una alternativa embebida tipo H2/SQLite, así que sí o sí necesitás un Postgres real corriendo en algún lado). Dos formas de tenerlo:
  - **Instalado nativamente** en tu máquina (lo más común si ya usás Postgres para otros proyectos). Necesitás el usuario/contraseña de tu instalación y una base de datos creada (o dejás que Prisma la cree con el nombre que pongas en `DATABASE_URL`).
  - **Con Docker** (si no querés instalar Postgres nativo):
    ```bash
    docker run -d --name unalome-postgres -e POSTGRES_PASSWORD=tu_password -e POSTGRES_DB=unalome_db -p 5432:5432 postgres:16-alpine
    ```
    Si el puerto 5432 ya está ocupado (por ejemplo porque ya tenés un Postgres nativo corriendo), mapealo a otro puerto libre, ej. `-p 5433:5432`, y usá ese puerto en `DATABASE_URL`.

## Backend
```bash
cd backend
cp .env.example .env
# Editá .env: como mínimo completá DATABASE_URL con tu usuario/contraseña/puerto
# reales de Postgres, y generá un JWT_SECRET (ver el comentario dentro del archivo).
npm install
npx prisma migrate dev
npm run db:seed   # opcional pero recomendado — crea usuarios de prueba (ver abajo)
npm run dev       # backend en http://localhost:3001
```

## Frontend
```bash
cd frontend
cp .env.example .env   # opcional en dev — Vite ya proxea /api y /uploads a localhost:3001
npm install
npm run dev             # frontend en http://localhost:5173
```

## Usuarios de prueba (creados por `npm run db:seed`)

| Rol     | Email                  | Contraseña   |
|---------|-------------------------|--------------|
| Admin   | admin@unalome.com       | Admin1234    |
| Docente | docente@unalome.com     | Docente1234  |
| Alumno  | alumno@unalome.com      | Alumno1234   |

## Notas

- Los emails (recuperación, notificaciones de entregas, etc.) usan Nodemailer con una cuenta de Gmail — si no completás `MAIL_USER`/`MAIL_PASS` en `.env`, el envío de mails falla silenciosamente en consola pero el resto de la app funciona igual.
- Cloudinary está en las dependencias del backend pero todavía no está integrado en el código (las imágenes de cursos/programas se guardan como URL de texto plano) — no hace falta configurarlo para correr el proyecto.

## 📅 Documentación Diaria (Dailys)

Toda la evolución del proyecto está documentada en la carpeta docs/dailys/.
Cada archivo contiene:

# Daily Log (XX-XX-XX)
#### 🎯 Objetivo del día (Qué quiero lograr hoy - máximo 3 cosas importantes)
#### ✅ Qué logré hoy 
#### 🐞 Problemas / Bugs encontrados 
- Bug 1: descripción breve → 
- solución o estado actual -
#### 🔄 Decisiones tomadas -

#### 📌 Próximos pasos para mañana (máximo 5) 

#### ⛔ Bloqueadores -

#### 📝 Notas adicionales / Ideas

Roadmap

- [ ] Integración con Mercado Pago
- [ ] Notificaciones push / en tiempo real
- [ ] Certificados automáticos
- [ ] Progreso de cursos para alumnos
- [ ] Mejoras en UI/UX y accesibilidad

👤 Autor
Francisco Campodonico

Desarrollador Full Stack - GitHub
