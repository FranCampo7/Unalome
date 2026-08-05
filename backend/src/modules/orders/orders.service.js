// ============================================================
// ORDERS SERVICE — Compras de cursos online
// ============================================================

import prisma from '../../config/db.js'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
})

const enviarEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({ from: process.env.MAIL_FROM, to, subject, html })
  } catch (err) {
    console.error('⚠️ Error de email:', err.message)
  }
}

// Crear orden (el alumno inicia la compra)
export const createOrder = async (userId, courseId) => {
  const curso = await prisma.course.findUnique({ where: { id: courseId } })

  if (!curso || !curso.publicado) {
    const error = new Error('Curso no encontrado.')
    error.statusCode = 404
    throw error
  }

  // CASO LÍMITE: Ya compró este curso
  const ordenExistente = await prisma.order.findUnique({
    where: { userId_courseId: { userId, courseId } }
  })

  if (ordenExistente?.estado === 'CONFIRMADO') {
    const error = new Error('Ya tenés acceso a este curso.')
    error.statusCode = 409
    throw error
  }

  // Si tiene una orden PENDIENTE la reutilizamos (no creamos duplicados)
  if (ordenExistente?.estado === 'PENDIENTE') {
    return { orden: ordenExistente, nueva: false }
  }

  const orden = await prisma.order.create({
    data: {
      userId,
      courseId,
      total: curso.precio,
      estado: 'PENDIENTE'
    },
    include: {
      course: { select: { titulo: true, precio: true } },
      user:   { select: { nombre: true, email: true } }
    }
  })

  // Email de confirmación al alumno con instrucciones de pago
  await enviarEmail({
    to: orden.user.email,
    subject: `Instrucciones de pago — ${orden.course.titulo}`,
    html: `
      <h2>¡Gracias por tu interés en ${orden.course.titulo}!</h2>
      <p>Para completar tu compra, realizá una transferencia por <strong>$${orden.course.precio}</strong> al siguiente alias:</p>
      <h3 style="background:#f0f0f0;padding:12px;border-radius:8px;">${process.env.ALIAS_TRANSFERENCIA}</h3>
      <p>Una vez realizada, enviá el comprobante respondiendo este email o por WhatsApp.</p>
      <p>Tu acceso se activará dentro de las 24hs hábiles.</p>
      <p><em>Número de orden: #${orden.id}</em></p>
    `
  })

  return { orden, nueva: true }
}

// Confirmar orden (el admin verifica la transferencia)
export const confirmOrder = async (orderId, adminId, { comprobante, alias }) => {
  const orden = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user:   { select: { nombre: true, email: true } },
      course: { select: { titulo: true } }
    }
  })

  if (!orden) {
    const error = new Error('Orden no encontrada.')
    error.statusCode = 404
    throw error
  }

  if (orden.estado === 'CONFIRMADO') {
    const error = new Error('Esta orden ya fue confirmada.')
    error.statusCode = 409
    throw error
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      estado: 'CONFIRMADO',
      comprobante,
      alias,
    }
  })

  // Email al alumno: su acceso está activo
  await enviarEmail({
    to: orden.user.email,
    subject: `✅ Acceso activado — ${orden.course.titulo}`,
    html: `
      <h2>¡Tu pago fue confirmado!</h2>
      <p>Ya podés acceder a <strong>${orden.course.titulo}</strong> desde la plataforma.</p>
      <a href="${process.env.FRONTEND_URL}/cursos/${orden.courseId}" 
         style="background:#E8521A;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;">
        Ir al curso
      </a>
    `
  })

  return updated
}

// Cancelar orden
export const cancelOrder = async (orderId, userId, rol) => {
  const orden = await prisma.order.findUnique({ where: { id: orderId } })

  if (!orden) {
    const error = new Error('Orden no encontrada.')
    error.statusCode = 404
    throw error
  }

  // SEGURIDAD: Solo el dueño de la orden o el admin pueden cancelarla
  if (rol !== 'ADMIN' && orden.userId !== userId) {
    const error = new Error('No tenés permiso para cancelar esta orden.')
    error.statusCode = 403
    throw error
  }

  // CASO LÍMITE: No se puede cancelar una orden ya confirmada
  if (orden.estado === 'CONFIRMADO') {
    const error = new Error('No podés cancelar una orden ya confirmada. Contactá al instituto.')
    error.statusCode = 409
    throw error
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { estado: 'CANCELADO' }
  })
}

// Obtener órdenes del usuario logueado
export const getMyOrders = async (userId) => {
  return prisma.order.findMany({
    where: { userId },
    include: {
      course: { select: { id: true, titulo: true, imagen: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
}

// Obtener todas las órdenes (admin)
export const getAllOrders = async (estado = null) => {
  return prisma.order.findMany({
    where: { ...(estado && { estado }) },
    include: {
      user:   { select: { id: true, nombre: true, apellido: true, email: true } },
      course: { select: { id: true, titulo: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
}