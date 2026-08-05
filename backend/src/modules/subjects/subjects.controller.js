import { validationResult } from 'express-validator'
import * as subjectsService from './subjects.service.js'

export const getByProgram = async (req, res, next) => {
  try {
    const programId = parseInt(req.params.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'ID de programa inválido.' })

    const subjects = await subjectsService.getSubjectsByProgram(
      programId,
      req.usuario.id,
      req.usuario.rol
    )
    res.json({ subjects })
  } catch (error) { next(error) }
}

export const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })

    const subject = await subjectsService.getSubjectById(id, req.usuario.id, req.usuario.rol)
    res.json({ subject })
  } catch (error) { next(error) }
}

export const create = async (req, res, next) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })

    const programId = parseInt(req.params.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'ID de programa inválido.' })

    const subject = await subjectsService.createSubject(
      programId,
      req.usuario.id,
      req.usuario.rol,
      req.body
    )
    res.status(201).json({ subject })
  } catch (error) { next(error) }
}

export const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })

    const subject = await subjectsService.updateSubject(
      id,
      req.usuario.id,
      req.usuario.rol,
      req.body
    )
    res.json({ subject })
  } catch (error) { next(error) }
}

export const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })

    const result = await subjectsService.deleteSubject(id, req.usuario.id, req.usuario.rol)
    // Si fue soft-delete (activo: false), lo informamos
    const mensaje = result.activo === false
      ? 'Materia desactivada (tenía módulos asociados).'
      : 'Materia eliminada correctamente.'
    res.json({ mensaje })
  } catch (error) { next(error) }
}

export const assignModule = async (req, res, next) => {
  try {
    const subjectId = parseInt(req.params.id)
    const moduleId  = parseInt(req.body.moduleId)

    if (isNaN(subjectId) || isNaN(moduleId)) {
      return res.status(400).json({ error: 'IDs inválidos.' })
    }

    const modulo = await subjectsService.assignModuleToSubject(
      subjectId,
      moduleId,
      req.usuario.id,
      req.usuario.rol
    )
    res.json({ modulo })
  } catch (error) { next(error) }
}
