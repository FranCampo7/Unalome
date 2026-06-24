import { validationResult } from 'express-validator'
import * as programsService from './programs.service.js'

    export const getAll = async (req, res, next) => {
    try {
        // El docente solo ve sus programas, el admin ve todos
        const docenteId = req.usuario.rol === 'DOCENTE' ? req.usuario.id : null
        const programas = await programsService.getAllPrograms(docenteId)
        res.json({ programas })
    } catch (error) { next(error) }
    }

    export const getById = async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
        const programa = await programsService.getProgramById(id, req.usuario.id, req.usuario.rol)
        res.json({ programa })
    } catch (error) { next(error) }
    }

    export const create = async (req, res, next) => {
    try {
        const errores = validationResult(req)
        if (!errores.isEmpty()) {
        return res.status(400).json({ error: 'Datos inválidos.', detalles: errores.array() })
        }

        const { nombre, descripcion, imagen } = req.body
        // Si el admin crea el programa, puede asignar un docenteId
        // Si el docente lo crea, se asigna a sí mismo
        const docenteId = req.usuario.rol === 'ADMIN'
        ? parseInt(req.body.docenteId) || req.usuario.id
        : req.usuario.id

        const programa = await programsService.createProgram({ nombre, descripcion, imagen, docenteId })
        res.status(201).json({ mensaje: 'Programa creado.', programa })
    } catch (error) { next(error) }
    }

    export const update = async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
        const programa = await programsService.updateProgram(id, req.usuario.id, req.usuario.rol, req.body)
        res.json({ mensaje: 'Programa actualizado.', programa })
    } catch (error) { next(error) }
}

export const deleteProgram = async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
        const resultado = await programsService.deleteProgram(id)
        // Si quedó con activo:false fue soft-delete (tenía alumnos)
        const mensaje = resultado.activo === false
            ? 'Programa desactivado (tenía alumnos inscriptos).'
            : 'Programa eliminado correctamente.'
        res.json({ mensaje, programa: resultado })
    } catch (error) { next(error) }
}

export const getAlumnos = async (req, res, next) => {
    try {
        const programId = parseInt(req.params.id)
        if (isNaN(programId)) return res.status(400).json({ error: 'ID inválido.' })
        const alumnos = await programsService.getProgramAlumnos(programId, req.usuario.id, req.usuario.rol)
        res.json({ alumnos })
    } catch (error) { next(error) }
}