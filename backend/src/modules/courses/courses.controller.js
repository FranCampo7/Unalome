import * as coursesService from './courses.service.js'

export const getAll = async (req, res, next) => {
  try {
    // Admin ve todos los cursos (publicados y borradores)
    const soloPublicados = req.usuario?.rol !== 'ADMIN'
    const cursos = await coursesService.getAllCourses(soloPublicados)
    res.json({ cursos })
  } catch (error) { next(error) }
}

export const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    // Pasamos el usuarioId para saber si tiene acceso (puede ser null si no está logueado)
    const curso = await coursesService.getCourseById(id, req.usuario?.id, req.usuario?.rol)
    res.json({ curso })
  } catch (error) { next(error) }
}

export const create = async (req, res, next) => {
  try {
    const curso = await coursesService.createCourse(req.body)
    res.status(201).json({ mensaje: 'Curso creado.', curso })
  } catch (error) { next(error) }
}

export const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const curso = await coursesService.updateCourse(id, req.body)
    res.json({ mensaje: 'Curso actualizado.', curso })
  } catch (error) { next(error) }
}

export const addModule = async (req, res, next) => {
  try {
    const courseId = parseInt(req.params.id)
    if (isNaN(courseId)) return res.status(400).json({ error: 'ID inválido.' })
    const modulo = await coursesService.addCourseModule(courseId, req.body)
    res.status(201).json({ mensaje: 'Módulo agregado.', modulo })
  } catch (error) { next(error) }
}

export const updateModule = async (req, res, next) => {
  try {
    const moduleId = parseInt(req.params.moduleId)
    if (isNaN(moduleId)) return res.status(400).json({ error: 'ID inválido.' })
    const modulo = await coursesService.updateCourseModule(moduleId, req.body)
    res.json({ mensaje: 'Módulo actualizado.', modulo })
  } catch (error) { next(error) }
}

export const deleteModule = async (req, res, next) => {
  try {
    const moduleId = parseInt(req.params.moduleId)
    if (isNaN(moduleId)) return res.status(400).json({ error: 'ID inválido.' })
    await coursesService.deleteCourseModule(moduleId)
    res.json({ mensaje: 'Módulo eliminado.' })
  } catch (error) { next(error) }
}