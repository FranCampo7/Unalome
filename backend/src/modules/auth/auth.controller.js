// ============================================================
// AUTH CONTROLLER — Maneja req/res para autenticación
// ============================================================
// El controller es el intermediario entre la ruta HTTP y el service.
// Su responsabilidad:
//   1. Extraer datos del request (req.body, req.params)
//   2. Validar el formato básico del input
//   3. Llamar al service con los datos limpios
//   4. Responder al cliente con el resultado
//
// NO contiene lógica de negocio — eso es del service.
// ============================================================

import { validationResult } from 'express-validator'
import { registerService, loginService } from './auth.service.js'
import prisma from '../../config/db.js'

// ============================================================
// POST /api/auth/register
// ============================================================
export const register = async (req, res, next) => {
    try {
        // Verificamos los errores de validación definidos en las rutas
        // (express-validator los acumula, acá los leemos)
        const errores = validationResult(req)
        if (!errores.isEmpty()) {
        return res.status(400).json({
            error: 'Datos inválidos.',
            detalles: errores.array().map(e => ({
            campo: e.path,
            mensaje: e.msg
            }))
        })
        }

        const { nombre, apellido, email, password } = req.body

        const resultado = await registerService({ nombre, apellido, email, password })

        // 201 Created → se creó un nuevo recurso
        res.status(201).json({
        mensaje: '¡Cuenta creada exitosamente!',
        usuario: resultado.usuario,
        token: resultado.token
        })

    } catch (error) {
        // Pasamos el error al error handler global de app.js
        // (el que definimos con los 4 parámetros al final)
        next(error)
    }
    }

    // ============================================================
    // POST /api/auth/login
    // ============================================================
    export const login = async (req, res, next) => {
    try {
        const errores = validationResult(req)
        if (!errores.isEmpty()) {
        return res.status(400).json({
            error: 'Datos inválidos.',
            detalles: errores.array().map(e => ({
            campo: e.path,
            mensaje: e.msg
            }))
        })
        }

        const { email, password } = req.body

        const resultado = await loginService({ email, password })

        // 200 OK → operación exitosa
        res.status(200).json({
        mensaje: 'Sesión iniciada correctamente.',
        usuario: resultado.usuario,
        token: resultado.token
        })

    } catch (error) {
        next(error)
    }
    }

    // ============================================================
    // GET /api/auth/me
    // Devuelve los datos del usuario actualmente logueado
    // Requiere verificarToken (el usuario está en req.usuario)
    // ============================================================
    export const getMe = async (req, res, next) => {
    try {
        // req.usuario viene del middleware verificarToken
        // Solo tiene los datos del JWT — buscamos el registro completo en DB
        // para asegurarnos de que el usuario sigue activo y existente
        const usuario = await prisma.user.findUnique({
        where: { id: req.usuario.id },
        select: {
            id: true,
            nombre: true,
            apellido: true,
            email: true,
            rol: true,
            avatar: true,
            activo: true,
            createdAt: true,
        }
        })

        if (!usuario || !usuario.activo) {
        return res.status(401).json({
            error: 'Usuario no encontrado o desactivado.',
            code: 'USER_NOT_FOUND'
        })
        }

        res.json({ usuario })

    } catch (error) {
        next(error)
    }
}