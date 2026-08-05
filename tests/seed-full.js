// ============================================================
// SEED COMPLETO — Datos de prueba para testing funcional
// ============================================================
// Crea usuarios, programas, materias, módulos, cursos,
// órdenes, submissions, avisos, chats y certificados de prueba.
//
// Uso: node tests/seed-full.js
// Requiere: DATABASE_URL en .env, npm run db:generate previo
// ============================================================

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('\n🌱 Seed completo de testing\n')

  const hash = (pwd) => bcrypt.hash(pwd, 10)

  // ── USUARIOS ──
  const pwdAdmin   = await hash('Admin1234')
  const pwdDocente = await hash('Docente1234')
  const pwdAlumno  = await hash('Alumno1234')

  const admin = await prisma.user.upsert({
    where:  { email: 'admin@unalome.com' },
    update: {},
    create: { nombre: 'Admin', apellido: 'Unalome', email: 'admin@unalome.com', password: pwdAdmin, rol: 'ADMIN' }
  })
  console.log('✅ Admin:', admin.email)

  const docente1 = await prisma.user.upsert({
    where:  { email: 'docente1@unalome.com' },
    update: {},
    create: { nombre: 'María', apellido: 'González', email: 'docente1@unalome.com', password: pwdDocente, rol: 'DOCENTE' }
  })
  console.log('✅ Docente 1:', docente1.email)

  const docente2 = await prisma.user.upsert({
    where:  { email: 'docente2@unalome.com' },
    update: {},
    create: { nombre: 'Carlos', apellido: 'López', email: 'docente2@unalome.com', password: pwdDocente, rol: 'DOCENTE' }
  })
  console.log('✅ Docente 2:', docente2.email)

  const alumno1 = await prisma.user.upsert({
    where:  { email: 'alumno1@unalome.com' },
    update: {},
    create: { nombre: 'Juan', apellido: 'Pérez', email: 'alumno1@unalome.com', password: pwdAlumno, rol: 'ALUMNO' }
  })
  console.log('✅ Alumno 1:', alumno1.email)

  const alumno2 = await prisma.user.upsert({
    where:  { email: 'alumno2@unalome.com' },
    update: {},
    create: { nombre: 'Ana', apellido: 'Martínez', email: 'alumno2@unalome.com', password: pwdAlumno, rol: 'ALUMNO' }
  })
  console.log('✅ Alumno 2:', alumno2.email)

  // Alumno desactivado (para testear login desactivado)
  const alumnoInactivo = await prisma.user.upsert({
    where:  { email: 'alumno_inactivo@unalome.com' },
    update: {},
    create: { nombre: 'Inactivo', apellido: 'Usuario', email: 'alumno_inactivo@unalome.com', password: pwdAlumno, rol: 'ALUMNO', activo: false }
  })
  console.log('✅ Alumno inactivo:', alumnoInactivo.email)

  // ── PROGRAMAS ──

  // Programa 1: con materias, varios módulos
  const prog1 = await prisma.program.upsert({
    where:  { id: 1 },
    update: {},
    create: {
      nombre: 'Ingreso Universitario — Ciencias Económicas 2024',
      descripcion: 'Preparación completa para el ingreso a Ciencias Económicas.',
      docenteId: docente1.id,
    }
  })
  console.log('✅ Programa 1:', prog1.nombre)

  // Programa 2: sin materias, para probar vista flat
  const prog2 = await prisma.program.upsert({
    where:  { id: 2 },
    update: {},
    create: {
      nombre: 'Taller de Oratoria y Comunicación',
      descripcion: 'Desarrollá tus habilidades de comunicación oral.',
      docenteId: docente1.id,
    }
  })
  console.log('✅ Programa 2:', prog2.nombre)

  // Programa 3: del docente 2
  const prog3 = await prisma.program.upsert({
    where:  { id: 3 },
    update: {},
    create: {
      nombre: 'Programación Web desde Cero',
      descripcion: 'Aprendé HTML, CSS y JavaScript.',
      docenteId: docente2.id,
    }
  })
  console.log('✅ Programa 3:', prog3.nombre)

  // Programa 4: inactivo (soft-delete)
  const prog4 = await prisma.program.upsert({
    where:  { id: 4 },
    update: {},
    create: {
      nombre: 'Programa Antiguo (inactivo)',
      descripcion: 'Este programa ya no está disponible.',
      docenteId: docente1.id,
      activo: false,
    }
  })
  console.log('✅ Programa 4 (inactivo):', prog4.nombre)

  // ── INSCRIPCIONES ──
  await prisma.enrollment.upsert({
    where:  { alumnoId_programId: { alumnoId: alumno1.id, programId: prog1.id } },
    update: {},
    create: { alumnoId: alumno1.id, programId: prog1.id }
  })
  await prisma.enrollment.upsert({
    where:  { alumnoId_programId: { alumnoId: alumno1.id, programId: prog2.id } },
    update: {},
    create: { alumnoId: alumno1.id, programId: prog2.id }
  })
  await prisma.enrollment.upsert({
    where:  { alumnoId_programId: { alumnoId: alumno2.id, programId: prog3.id } },
    update: {},
    create: { alumnoId: alumno2.id, programId: prog3.id }
  })
  console.log('✅ Inscripciones creadas')

  // ── MATERIAS (solo en programa 1) ──
  const subj1 = await prisma.subject.upsert({
    where:  { id: 1 },
    update: {},
    create: { nombre: 'Matemática', descripcion: 'Contenidos de matemática básica.', orden: 0, programId: prog1.id }
  })
  const subj2 = await prisma.subject.upsert({
    where:  { id: 2 },
    update: {},
    create: { nombre: 'Lengua', descripcion: 'Comprensión de textos y gramática.', orden: 1, programId: prog1.id }
  })
  console.log('✅ Materias creadas')

  // ── MÓDULOS ──

  // Programa 1 — Materia Matemática
  const modProg1_1 = await prisma.module.upsert({
    where: { id: 1 },
    update: {},
    create: { titulo: 'Bienvenida al curso', tipo: 'INFORMACION', contenido: 'Bienvenido al programa de ingreso. Este módulo explica la metodología de trabajo.', orden: 0, programId: prog1.id, subjectId: subj1.id, publicado: true }
  })
  await prisma.module.upsert({
    where: { id: 2 },
    update: {},
    create: { titulo: 'Números Reales', tipo: 'VIDEO', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', orden: 1, programId: prog1.id, subjectId: subj1.id, publicado: true }
  })
  await prisma.module.upsert({
    where: { id: 3 },
    update: {},
    create: { titulo: 'Ejercicios de Números Reales', tipo: 'TAREA', contenido: 'Resolver los ejercicios 1 al 10 de la guía.', orden: 2, programId: prog1.id, subjectId: subj1.id, publicado: true }
  })

  // Programa 1 — Materia Lengua (unpublished module for edge case)
  await prisma.module.upsert({
    where: { id: 4 },
    update: {},
    create: { titulo: 'Gramática Básica', tipo: 'INFORMACION', contenido: 'Conceptos fundamentales de gramática.', orden: 0, programId: prog1.id, subjectId: subj2.id, publicado: true }
  })
  await prisma.module.upsert({
    where: { id: 5 },
    update: {},
    create: { titulo: 'Módulo Borrador (no publicado)', tipo: 'INFORMACION', contenido: 'Este módulo no debería verse.', orden: 1, programId: prog1.id, subjectId: subj2.id, publicado: false }
  })

  // Programa 2 — sin materias (vista flat)
  await prisma.module.upsert({
    where: { id: 6 },
    update: {},
    create: { titulo: 'Introducción a la Oratoria', tipo: 'VIDEO', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', orden: 0, programId: prog2.id, publicado: true }
  })
  await prisma.module.upsert({
    where: { id: 7 },
    update: {},
    create: { titulo: 'Práctica de Discurso', tipo: 'TAREA', contenido: 'Grabar un video de 2 minutos presentándote.', orden: 1, programId: prog2.id, publicado: true }
  })

  console.log('✅ Módulos creados')

  // ── PROGRESS (alumno1 ya vio algunos módulos) ──
  await prisma.moduleProgress.upsert({
    where: { alumnoId_moduleId: { alumnoId: alumno1.id, moduleId: modProg1_1.id } },
    update: {},
    create: { alumnoId: alumno1.id, moduleId: modProg1_1.id, visto: true }
  })
  console.log('✅ Progress registrado')

  // ── SUBMISSIONS ──
  await prisma.submission.upsert({
    where: { alumnoId_moduleId: { alumnoId: alumno1.id, moduleId: 3 } },
    update: {},
    create: { alumnoId: alumno1.id, moduleId: 3, contenido: 'Resolución de ejercicios 1-10 completada.', estado: 'PENDIENTE' }
  })
  await prisma.submission.upsert({
    where: { alumnoId_moduleId: { alumnoId: alumno1.id, moduleId: 7 } },
    update: {},
    create: { alumnoId: alumno1.id, moduleId: 7, contenido: 'Link al video de presentación.', estado: 'APROBADO', calificacion: 8, feedback: 'Buen trabajo, mejorá la dicción.' }
  })
  console.log('✅ Submissions creadas')

  // ── CURSOS ONLINE ──
  const curso1 = await prisma.course.upsert({
    where: { id: 1 },
    update: {},
    create: { titulo: 'Técnicas de Estudio y Organización', descripcion: 'Aprendé a estudiar de forma eficiente con técnicas probadas.', precio: 5000, publicado: true }
  })
  const curso2 = await prisma.course.upsert({
    where: { id: 2 },
    update: {},
    create: { titulo: 'Herramientas Digitales para el Aula', descripcion: 'Google Classroom, Drive, Meet y más.', precio: 3500, publicado: true }
  })
  const curso3 = await prisma.course.upsert({
    where: { id: 3 },
    update: {},
    create: { titulo: 'Curso Borrador (no publicado)', descripcion: 'Este curso está en preparación.', precio: 0, publicado: false }
  })
  console.log('✅ Cursos online creados')

  // ── COURSE MODULES ──
  await prisma.courseModule.upsert({
    where: { id: 1 },
    update: {},
    create: { titulo: 'Método Pomodoro', tipo: 'VIDEO', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', orden: 0, courseId: curso1.id, publicado: true }
  })
  await prisma.courseModule.upsert({
    where: { id: 2 },
    update: {},
    create: { titulo: 'Técnicas de Subrayado', tipo: 'INFORMACION', contenido: 'Texto sobre técnicas de subrayado.', orden: 1, courseId: curso1.id, publicado: true }
  })
  console.log('✅ Course modules creados')

  // ── ÓRDENES ──
  await prisma.order.upsert({
    where: { userId_courseId: { userId: alumno1.id, courseId: curso1.id } },
    update: {},
    create: { userId: alumno1.id, courseId: curso1.id, total: 5000, estado: 'CONFIRMADO' }
  })
  await prisma.order.upsert({
    where: { userId_courseId: { userId: alumno1.id, courseId: curso2.id } },
    update: {},
    create: { userId: alumno1.id, courseId: curso2.id, total: 3500, estado: 'PENDIENTE' }
  })
  console.log('✅ Órdenes creadas')

  // ── AVISOS ──
  await prisma.announcement.upsert({
    where: { id: 1 },
    update: {},
    create: { titulo: 'Bienvenidos al ciclo 2024', contenido: '¡Arrancamos las clases! Revisá el cronograma en la sección de materiales.', docenteId: docente1.id, programId: prog1.id }
  })
  await prisma.announcement.upsert({
    where: { id: 2 },
    update: {},
    create: { titulo: 'Recordatorio parcial', contenido: 'El próximo viernes tenemos el primer parcial de Matemática.', docenteId: docente1.id, programId: prog1.id }
  })
  console.log('✅ Avisos creados')

  // ── CERTIFICADO ──
  await prisma.certificate.upsert({
    where: { userId_programId: { userId: alumno1.id, programId: prog2.id } },
    update: {},
    create: { userId: alumno1.id, programId: prog2.id, estado: 'EMITIDO' }
  })
  console.log('✅ Certificado creado')

  // ── CHAT ──
  const chat = await prisma.chat.upsert({
    where: { id: 1 },
    update: {},
    create: {}
  })
  await prisma.chatParticipant.upsert({
    where: { chatId_userId: { chatId: chat.id, userId: alumno1.id } },
    update: {},
    create: { chatId: chat.id, userId: alumno1.id }
  })
  await prisma.chatParticipant.upsert({
    where: { chatId_userId: { chatId: chat.id, userId: docente1.id } },
    update: {},
    create: { chatId: chat.id, userId: docente1.id }
  })
  await prisma.message.upsert({
    where: { id: 1 },
    update: {},
    create: { contenido: 'Hola profe, tengo una duda sobre el ejercicio 3.', chatId: chat.id, senderId: alumno1.id, receiverId: docente1.id }
  })
  console.log('✅ Chat con mensaje creado')

  // ── RESUMEN ──
  console.log('\n🎉 Seed completado exitosamente')
  console.log('────────────────────────────────────────────────────')
  console.log('Credenciales de prueba:')
  console.log('  Admin:   admin@unalome.com       / Admin1234')
  console.log('  Docente1: docente1@unalome.com   / Docente1234')
  console.log('  Docente2: docente2@unalome.com   / Docente1234')
  console.log('  Alumno1:  alumno1@unalome.com    / Alumno1234')
  console.log('  Alumno2:  alumno2@unalome.com    / Alumno1234')
  console.log('  Inactivo: alumno_inactivo@unalome.com / Alumno1234')
  console.log('────────────────────────────────────────────────────')
}

main()
  .catch(e => { console.error('❌ Error en seed:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
