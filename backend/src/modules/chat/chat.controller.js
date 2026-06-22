// chat.controller.js
import * as chatService from './chat.service.js'

export const getOrCreate = async (req, res, next) => {
  try {
    const otroUserId = parseInt(req.params.userId)
    if (isNaN(otroUserId)) return res.status(400).json({ error: 'ID inválido.' })
    // CASO LÍMITE: No podés chatear con vos mismo
    if (otroUserId === req.usuario.id) {
      return res.status(400).json({ error: 'No podés iniciar un chat con vos mismo.' })
    }
    const chat = await chatService.getOrCreateChat(req.usuario.id, otroUserId)
    res.json({ chat })
  } catch (error) { next(error) }
}

export const sendMessage = async (req, res, next) => {
  try {
    const chatId    = parseInt(req.params.chatId)
    const receiverId = parseInt(req.body.receiverId)
    if (isNaN(chatId) || isNaN(receiverId)) return res.status(400).json({ error: 'IDs inválidos.' })
    const message = await chatService.sendMessage(chatId, req.usuario.id, receiverId, req.body.contenido)
    res.status(201).json({ message })
  } catch (error) { next(error) }
}

export const markRead = async (req, res, next) => {
  try {
    const chatId = parseInt(req.params.chatId)
    if (isNaN(chatId)) return res.status(400).json({ error: 'ID inválido.' })
    await chatService.markAsRead(chatId, req.usuario.id)
    res.json({ mensaje: 'Mensajes marcados como leídos.' })
  } catch (error) { next(error) }
}

export const getMyChats = async (req, res, next) => {
  try {
    const chats = await chatService.getMyChats(req.usuario.id)
    res.json({ chats })
  } catch (error) { next(error) }
}