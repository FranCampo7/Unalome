// certificates.service.js
import prisma from '../../config/db.js'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
})

// Solicitar certificado (alumno completó el programa)
export const requestCertificate = async (alumnoId, programId) => {

  // Verificar que está inscripto en el programa
  const enrollment = await prisma.enrollment.findUnique({
    where: { alumnoId_programId: { alumnoId, programId } }
  })

  if (!enrollment) {
    const error = new Error('No estás inscripto en este programa.')
    error.statusCode = 403
    throw error
  }

  // Verificar que completó el 100% del programa
  const modulos = await prisma.module.findMany({
    where: { programId, publicado: true },
    include: {
      moduleProgress: { where: { alumnoId } },
      submissions: { where: { alumnoId, estado: 'APROBADO' } }
    }
  })

  const totalModulos = modulos.length
  if (totalModulos === 0) {
    const error = new Error('Este programa no tiene módulos publicados.')
    error.statusCode = 400
    throw error
  }

  const completados = modulos.filter(m => {
    if (m.tipo === 'TAREA') return m.submissions.length > 0
    return m.moduleProgress.some(p => p.visto)
  })

  // CASO LÍMITE: No puede pedir certificado sin completar el 100%
  if (completados.length < totalModulos) {
    const error = new Error(
      `Debés completar el programa antes de solicitar el certificado. ` +
      `Progreso actual: ${completados.length}/${totalModulos} módulos.`
    )
    error.statusCode = 400
    throw error
  }

  // Verificar que no tiene ya una solicitud
  const existente = await prisma.certificate.findUnique({
    where: { userId_programId: { userId: alumnoId, programId } }
  })

  if (existente) {
    const error = new Error(`Ya solicitaste el certificado. Estado: ${existente.estado}.`)
    error.statusCode = 409
    throw error
  }

  const certificado = await prisma.certificate.create({
    data: { userId: alumnoId, programId },
    include: {
      user: { select: { nombre: true, apellido: true, email: true } }
    }
  })

  // Notificar al instituto
  await transporter.sendMail({
    from:    process.env.MAIL_FROM,
    to:      process.env.MAIL_USER, // Email del instituto
    subject: `Nueva solicitud de certificado`,
    html: `
      <h2>Solicitud de certificado</h2>
      <p><strong>Alumno:</strong> ${certificado.user.nombre} ${certificado.user.apellido}</p>
      <p><strong>Email:</strong> ${certificado.user.email}</p>
      <p><strong>Programa ID:</strong> ${programId}</p>
      <p>El alumno completó el 100% del programa y solicita su certificado.</p>
    `
  }).catch(e => console.error('⚠️ Error email:', e.message))

  return certificado
}

export const getAllCertificates = async (estado = null) => {
  return prisma.certificate.findMany({
    where: { ...(estado && { estado }) },
    include: {
      user: { select: { id: true, nombre: true, apellido: true, email: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
}

export const updateCertificateStatus = async (id, estado) => {
  if (!['SOLICITADO', 'EMITIDO'].includes(estado)) {
    const error = new Error('Estado inválido.')
    error.statusCode = 400
    throw error
  }

  return prisma.certificate.update({
    where: { id },
    data: { estado },
    include: {
      user: { select: { nombre: true, email: true } }
    }
  })
}