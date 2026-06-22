// ============================================================
// SUBMISSIONS SERVICE — Entregas de tareas
// ============================================================

import prisma from '../../config/db.js'
import nodemailer from 'nodemailer'

// Configuración del transporter de email — reutilizable
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  }
})

// Helper para enviar notificaciones
const enviarNotificacion = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({ from: process.env.MAIL_FROM, to, subject, html })
  } catch (error) {
    // IMPORTANTE: Si falla el email, NO fallamos la operación principal
    // El alumno tiene su entrega guardada — el email es secundario
    console.error('⚠️ Error enviando email (operación continuó):', error.message)
  }
}

// Crear entrega (el alumno entrega una tarea)
export const createSubmission = async (moduleId, alumnoId, { contenido, archivoUrl }) => {

  // Verificar que el módulo existe y es de tipo TAREA
  const modulo = await prisma.module.findUnique({
    where: { id: moduleId },
    include: {
      program: {
        include: {
          enrollments: { where: { alumnoId } },
          docente: { select: { email: true, nombre: true } }
        }
      }
    }
  })

  if (!modulo || !modulo.publicado) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }

  // CASO LÍMITE: Solo se puede entregar en módulos de tipo TAREA
  if (modulo.tipo !== 'TAREA') {
    const error = new Error('Este módulo no acepta entregas.')
    error.statusCode = 400
    throw error
  }

  // SEGURIDAD: Verificar que el alumno está inscripto
  if (modulo.program.enrollments.length === 0) {
    const error = new Error('No tenés acceso a este módulo.')
    error.statusCode = 403
    throw error
  }

  // CASO LÍMITE: El alumno debe enviar al menos texto o archivo
  if (!contenido && !archivoUrl) {
    const error = new Error('Debés enviar contenido o un archivo.')
    error.statusCode = 400
    throw error
  }

  // CASO LÍMITE: Si ya tiene una entrega aprobada, no puede volver a entregar
  const entregaExistente = await prisma.submission.findUnique({
    where: { alumnoId_moduleId: { alumnoId, moduleId } }
  })

  if (entregaExistente?.estado === 'APROBADO') {
    const error = new Error('Esta tarea ya fue aprobada. No podés volver a entregar.')
    error.statusCode = 409
    throw error
  }

  let submission

  if (entregaExistente) {
    // Si existe y estaba RECHAZADA o PENDIENTE, actualizamos
    submission = await prisma.submission.update({
      where: { alumnoId_moduleId: { alumnoId, moduleId } },
      data: {
        contenido,
        archivoUrl,
        estado: 'PENDIENTE', // Vuelve a PENDIENTE para que el docente la revise
        feedback: null,      // Limpiamos el feedback anterior
        calificacion: null,
      },
      include: { alumno: { select: { nombre: true, email: true } } }
    })
  } else {
    submission = await prisma.submission.create({
      data: { moduleId, alumnoId, contenido, archivoUrl },
      include: { alumno: { select: { nombre: true, email: true } } }
    })
  }

  // Notificamos al docente que llegó una entrega
  await enviarNotificacion({
    to: modulo.program.docente.email,
    subject: `Nueva entrega: ${modulo.titulo}`,
    html: `
      <h2>Nueva entrega recibida</h2>
      <p><strong>Alumno:</strong> ${submission.alumno.nombre}</p>
      <p><strong>Tarea:</strong> ${modulo.titulo}</p>
      <p><strong>Programa:</strong> ${modulo.program.nombre}</p>
      <p>Ingresá a la plataforma para revisarla.</p>
    `
  })

  return submission
}

// Revisar entrega (el docente aprueba o rechaza)
export const reviewSubmission = async (submissionId, docenteId, { estado, feedback, calificacion }) => {

  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      module: {
        include: { program: true }
      },
      alumno: { select: { email: true, nombre: true } }
    }
  })

  if (!submission) {
    const error = new Error('Entrega no encontrada.')
    error.statusCode = 404
    throw error
  }

  // SEGURIDAD: El docente solo revisa entregas de sus programas
  if (submission.module.program.docenteId !== docenteId) {
    const error = new Error('No tenés permiso para revisar esta entrega.')
    error.statusCode = 403
    throw error
  }

  // CASO LÍMITE: Solo se pueden revisar entregas PENDIENTES
  if (submission.estado !== 'PENDIENTE') {
    const error = new Error('Esta entrega ya fue revisada.')
    error.statusCode = 409
    throw error
  }

  // Validar estado
  if (!['APROBADO', 'RECHAZADO'].includes(estado)) {
    const error = new Error('Estado inválido. Debe ser APROBADO o RECHAZADO.')
    error.statusCode = 400
    throw error
  }

  // CASO LÍMITE: Si rechaza, debe dar feedback obligatoriamente
  if (estado === 'RECHAZADO' && !feedback?.trim()) {
    const error = new Error('Debés proporcionar feedback al rechazar una entrega.')
    error.statusCode = 400
    throw error
  }

  const updated = await prisma.submission.update({
    where: { id: submissionId },
    data: {
      estado,
      feedback: feedback?.trim(),
      calificacion: calificacion ? parseFloat(calificacion) : null,
    }
  })

  // Notificamos al alumno del resultado
  const esAprobado = estado === 'APROBADO'
  await enviarNotificacion({
    to: submission.alumno.email,
    subject: `Tu entrega fue ${esAprobado ? 'aprobada ✅' : 'devuelta para revisión'}`,
    html: `
      <h2>Resultado de tu entrega</h2>
      <p><strong>Tarea:</strong> ${submission.module.titulo}</p>
      <p><strong>Estado:</strong> ${esAprobado ? '✅ Aprobada' : '❌ Rechazada'}</p>
      ${calificacion ? `<p><strong>Calificación:</strong> ${calificacion}</p>` : ''}
      ${feedback ? `<p><strong>Comentario del docente:</strong> ${feedback}</p>` : ''}
      <p>Ingresá a la plataforma para ver el detalle.</p>
    `
  })

  return updated
}

// Obtener entregas pendientes de un programa (para el docente)
export const getPendingSubmissions = async (programId, docenteId) => {
  const programa = await prisma.program.findUnique({ where: { id: programId } })

  if (!programa || programa.docenteId !== docenteId) {
    const error = new Error('Programa no encontrado o sin acceso.')
    error.statusCode = 403
    throw error
  }

  return prisma.submission.findMany({
    where: {
      estado: 'PENDIENTE',
      module: { programId }
    },
    include: {
      alumno: { select: { id: true, nombre: true, apellido: true, email: true } },
      module: { select: { id: true, titulo: true } }
    },
    orderBy: { createdAt: 'asc' } // Las más antiguas primero
  })
}

// Obtener todas las entregas de un alumno (para su panel)
export const getMySubmissions = async (alumnoId) => {
  return prisma.submission.findMany({
    where: { alumnoId },
    include: {
      module: {
        select: {
          id: true, titulo: true,
          program: { select: { id: true, nombre: true } }
        }
      }
    },
    orderBy: { updatedAt: 'desc' }
  })
}