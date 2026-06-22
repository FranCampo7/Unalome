# Unalome - Plataforma Educativa

![Status](https://img.shields.io/badge/Estado-En%20Desarrollo-FFD700?style=for-the-badge)
![Tech](https://img.shields.io/badge/Full%20Stack-Node.js%20%2B%20React-61DAFB?style=for-the-badge)

**Plataforma web completa** para el **Instituto Unalome** (Río Tercero, Córdoba). Combina cursos online, programas de ingreso universitario y aula virtual.

---

## ✨ Características Principales

- **Autenticación y roles**: Alumno, Docente y Admin
- **Gestión de Programas**: Creación y organización modular de contenidos
- **Sistema de Tareas**: Entregas por alumnos y revisión por docentes
- **Carrito de compras** y gestión de órdenes
- **Integraciones**: Cloudinary (imágenes), Nodemailer (emails)
- **Diseño**: Moderno, responsive y amigable

---

## 🛠 Tecnologías Utilizadas

| Capa         | Tecnologías                              |
|--------------|------------------------------------------|
| **Frontend** | React + Vite, Zustand, Axios, Lucide Icons |
| **Backend**  | Node.js, Express, Prisma, PostgreSQL, JWT |
| **Otros**    | Cloudinary, Nodemailer, Multer           |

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
## Backend
```Bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```
## Frontend
```Bash
cd frontend
npm install
npm run dev
```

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
