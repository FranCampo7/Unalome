import { validationResult } from 'express-validator'
import * as modulesService from './modules.service.js'

export const getByProgram = async (req, res, next) => {
  try {
    const programId = parseInt(req.params.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'ID inválido.' })
    const modulos = await modulesService.getModulesByProgram(programId, req.usuario.id, req.usuario.rol)
    res.json({ modulos })
  } catch (error) { next(error) }
}

export const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const modulo = await modulesService.getModuleById(id, req.usuario.id, req.usuario.rol)
    res.json({ modulo })
  } catch (error) { next(error) }
}

export const create = async (req, res, next) => {
  try {
    const errores = validationResult(req)
    if (!errores.isEmpty()) {
      return res.status(400).json({ error: 'Datos inválidos.', detalles: errores.array() })
    }
    const programId = parseInt(req.params.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'ID inválido.' })
    const modulo = await modulesService.createModule(programId, req.usuario.id, req.usuario.rol, req.body)
    res.status(201).json({ mensaje: 'Módulo creado.', modulo })
  } catch (error) { next(error) }
}

export const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const modulo = await modulesService.updateModule(id, req.usuario.id, req.usuario.rol, req.body)
    res.json({ mensaje: 'Módulo actualizado.', modulo })
  } catch (error) { next(error) }
}

export const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const resultado = await modulesService.deleteModule(id, req.usuario.id, req.usuario.rol)
    res.json({ mensaje: 'Módulo eliminado o despublicado.', resultado })
  } catch (error) { next(error) }
}

export const markViewed = async (req, res, next) => {
  try {
    const moduleId = parseInt(req.params.id)
    if (isNaN(moduleId)) return res.status(400).json({ error: 'ID inválido.' })
    const progress = await modulesService.markAsViewed(moduleId, req.usuario.id)
    res.json({ mensaje: 'Módulo marcado como visto.', progress })
  } catch (error) { next(error) }
}

export const getProgress = async (req, res, next) => {
  try {
    const programId = parseInt(req.params.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'ID inválido.' })
    const progress = await modulesService.getProgramProgress(programId, req.usuario.id)
    res.json({ progress })
  } catch (error) { next(error) }
}