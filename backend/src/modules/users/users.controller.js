import { validationResult } from 'express-validator'
import * as usersService from './users.service.js'

const handleValidation = (req, res) => {
    const errores = validationResult(req)
    if (!errores.isEmpty()) {
        res.status(400).json({
        error: 'Datos inválidos.',
        detalles: errores.array().map(e => ({ campo: e.path, mensaje: e.msg }))
        })
        return false
    }
    return true
}

export const getAll = async (req, res, next) => {
    try {
        const { rol, activo, search } = req.query
        // Convertimos el string "true"/"false" de query params a booleano
        const activoBoolean = activo === 'true' ? true : activo === 'false' ? false : undefined
        const usuarios = await usersService.getAllUsers({ rol, activo: activoBoolean, search })
        res.json({ usuarios })
    } catch (error) { next(error) }
}

export const getById = async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        // CASO LÍMITE: id no numérico
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
        const usuario = await usersService.getUserById(id)
        res.json({ usuario })
    } catch (error) { next(error) }
}

export const create = async (req, res, next) => {
    try {
        if (!handleValidation(req, res)) return
        const usuario = await usersService.createUser(req.body)
        res.status(201).json({ mensaje: 'Usuario creado.', usuario })
    } catch (error) { next(error) }
}

export const update = async (req, res, next) => {
    try {
        if (!handleValidation(req, res)) return
        const id = parseInt(req.params.id)
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
        const usuario = await usersService.updateUser(id, req.body)
        res.json({ mensaje: 'Usuario actualizado.', usuario })
    } catch (error) { next(error) }
}

export const remove = async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
        // Pasamos el ID del admin logueado para el check de auto-desactivación
        const resultado = await usersService.deleteUser(id, req.usuario.id)
        res.json({ mensaje: 'Usuario desactivado.', resultado })
    } catch (error) { next(error) }
}

export const enroll = async (req, res, next) => {
    try {
        const alumnoId  = parseInt(req.params.id)
        const programId = parseInt(req.body.programId)
        if (isNaN(alumnoId) || isNaN(programId)) {
        return res.status(400).json({ error: 'IDs inválidos.' })
        }
        const enrollment = await usersService.enrollAlumno(alumnoId, programId)
        res.status(201).json({ mensaje: 'Alumno inscripto correctamente.', enrollment })
    } catch (error) { next(error) }
}