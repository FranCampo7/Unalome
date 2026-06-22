// ============================================================
// SEED — Datos iniciales de la base de datos
// Crea el usuario admin por defecto y datos de prueba
// Correr con: npm run db:seed
// ============================================================

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed...')

  // Admin por defecto
  const adminPassword = await bcrypt.hash('Admin1234', 10)
  const admin = await prisma.user.upsert({
    where:  { email: 'admin@unalome.com' },
    update: {},
    create: {
      nombre:   'Admin',
      apellido: 'Unalome',
      email:    'admin@unalome.com',
      password: adminPassword,
      rol:      'ADMIN',
    }
  })
  console.log('✅ Admin creado:', admin.email)

  // Docente de prueba
  const docentePassword = await bcrypt.hash('Docente1234', 10)
  const docente = await prisma.user.upsert({
    where:  { email: 'docente@unalome.com' },
    update: {},
    create: {
      nombre:   'María',
      apellido: 'González',
      email:    'docente@unalome.com',
      password: docentePassword,
      rol:      'DOCENTE',
    }
  })
  console.log('✅ Docente creado:', docente.email)

  // Alumno de prueba
  const alumnoPassword = await bcrypt.hash('Alumno1234', 10)
  const alumno = await prisma.user.upsert({
    where:  { email: 'alumno@unalome.com' },
    update: {},
    create: {
      nombre:   'Juan',
      apellido: 'Pérez',
      email:    'alumno@unalome.com',
      password: alumnoPassword,
      rol:      'ALUMNO',
    }
  })
  console.log('✅ Alumno creado:', alumno.email)

  // Programa de prueba
  const programa = await prisma.program.upsert({
    where:  { id: 1 },
    update: {},
    create: {
      nombre:      'Ingreso Universitario — Ciencias Económicas 2024',
      descripcion: 'Preparación completa para el ingreso a las carreras de Ciencias Económicas.',
      docenteId:   docente.id,
    }
  })
  console.log('✅ Programa creado:', programa.nombre)

  // Inscribir alumno en el programa
  await prisma.enrollment.upsert({
    where:  { alumnoId_programId: { alumnoId: alumno.id, programId: programa.id } },
    update: {},
    create: { alumnoId: alumno.id, programId: programa.id }
  })
  console.log('✅ Alumno inscripto en el programa')

  // Módulos de prueba
  const modulos = [
    { titulo: 'Bienvenida al curso', tipo: 'INFORMACION', contenido: 'Bienvenido al programa de ingreso...', orden: 0, publicado: true },
    { titulo: 'Introducción a Matemática', tipo: 'VIDEO', videoUrl: 'https://youtube.com/watch?v=example', orden: 1, publicado: true },
    { titulo: 'Práctica integradora N°1', tipo: 'TAREA', contenido: 'Resolver los ejercicios del PDF adjunto...', orden: 2, publicado: true },
  ]

  for (const m of modulos) {
    await prisma.module.create({
      data: { ...m, programId: programa.id }
    })
  }
  console.log('✅ Módulos de prueba creados')

  // Curso online de prueba
  await prisma.course.upsert({
    where:  { id: 1 },
    update: {},
    create: {
      titulo:      'Técnicas de Estudio y Organización',
      descripcion: 'Aprendé a estudiar de forma eficiente con técnicas probadas.',
      precio:      5000,
      publicado:   true,
    }
  })
  console.log('✅ Curso online de prueba creado')

  console.log('\n🎉 Seed completado exitosamente')
  console.log('─────────────────────────────────')
  console.log('Credenciales de prueba:')
  console.log('  Admin:   admin@unalome.com    / Admin1234')
  console.log('  Docente: docente@unalome.com  / Docente1234')
  console.log('  Alumno:  alumno@unalome.com   / Alumno1234')
  console.log('─────────────────────────────────')
}

main()
  .catch(e => { console.error('❌ Error en seed:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })