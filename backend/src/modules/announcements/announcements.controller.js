// announcements.controller.js
import * as announcementsService from './announcements.service.js'

export const getByProgram = async (req, res, next) => {
  try {
    const programId = parseInt(req.params.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'ID inválido.' })
    const avisos = await announcementsService.getByProgram(programId, req.usuario.id, req.usuario.rol)
    res.json({ avisos })
  } catch (error) { next(error) }
}

export const create = async (req, res, next) => {
  try {
    const { titulo, contenido, programId } = req.body
    if (!titulo || !contenido || !programId) {
      return res.status(400).json({ error: 'titulo, contenido y programId son requeridos.' })
    }
    const aviso = await announcementsService.create(
      req.usuario.id, req.usuario.rol,
      { titulo, contenido, programId: parseInt(programId) }
    )
    res.status(201).json({ mensaje: 'Aviso publicado.', aviso })
  } catch (error) { next(error) }
}

export const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    await announcementsService.remove(id, req.usuario.id, req.usuario.rol)
    res.json({ mensaje: 'Aviso eliminado.' })
  } catch (error) { next(error) }
}