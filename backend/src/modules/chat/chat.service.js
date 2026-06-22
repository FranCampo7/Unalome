// chat.service.js
import prisma from '../../config/db.js'

// Obtener o crear chat entre dos usuarios
export const getOrCreateChat = async (userId1, userId2) => {
  // Buscamos un chat donde ambos usuarios son participantes
  const chat = await prisma.chat.findFirst({
    where: {
      AND: [
        { participants: { some: { userId: userId1 } } },
        { participants: { some: { userId: userId2 } } },
      ]
    },
    include: {
      participants: {
        include: { user: { select: { id: true, nombre: true, apellido: true, avatar: true } } }
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 50 // Últimos 50 mensajes
      }
    }
  })

  if (chat) return chat

  // Si no existe, lo creamos
  return prisma.chat.create({
    data: {
      participants: {
        create: [{ userId: userId1 }, { userId: userId2 }]
      }
    },
    include: {
      participants: {
        include: { user: { select: { id: true, nombre: true, apellido: true, avatar: true } } }
      },
      messages: true
    }
  })
}

// Enviar mensaje
export const sendMessage = async (chatId, senderId, receiverId, contenido) => {
  // SEGURIDAD: Verificar que el sender es participante del chat
  const participante = await prisma.chatParticipant.findUnique({
    where: { chatId_userId: { chatId, userId: senderId } }
  })

  if (!participante) {
    const error = new Error('No tenés acceso a este chat.')
    error.statusCode = 403
    throw error
  }

  if (!contenido?.trim()) {
    const error = new Error('El mensaje no puede estar vacío.')
    error.statusCode = 400
    throw error
  }

  return prisma.message.create({
    data: {
      chatId,
      senderId,
      receiverId,
      contenido: contenido.trim()
    },
    include: {
      sender: { select: { id: true, nombre: true, avatar: true } }
    }
  })
}

// Marcar mensajes como leídos
export const markAsRead = async (chatId, userId) => {
  return prisma.message.updateMany({
    where: {
      chatId,
      receiverId: userId,
      leido: false
    },
    data: { leido: true }
  })
}

// Obtener mis chats
export const getMyChats = async (userId) => {
  return prisma.chat.findMany({
    where: { participants: { some: { userId } } },
    include: {
      participants: {
        where: { userId: { not: userId } }, // El otro participante
        include: { user: { select: { id: true, nombre: true, apellido: true, avatar: true } } }
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1 // Solo el último mensaje (para preview)
      },
      _count: {
        select: {
          messages: true // Para calcular no leídos después
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })
}