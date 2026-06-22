// ============================================================
// AUTH ROUTES — Define los endpoints de autenticación
// ============================================================
// El router de Express agrupa rutas relacionadas.
// app.js lo monta en /api/auth, entonces:
//   POST /register → POST /api/auth/register
//   POST /login    → POST /api/auth/login
//   GET  /me       → GET  /api/auth/me
// ============================================================

import { Router } from 'express'
import { body } from 'express-validator'
import { register, login, getMe } from './auth.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'

const router = Router()

// ============================================================
// Validaciones con express-validator
// Se definen como arrays de middlewares que se ejecutan
// ANTES del controlador. Si algo falla, el controlador
// lee los errores con validationResult(req).
// ============================================================

const validarRegistro = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre es requerido.')
        .isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres.'),

    body('apellido')
        .trim()
        .notEmpty().withMessage('El apellido es requerido.')
        .isLength({ min: 2, max: 50 }).withMessage('El apellido debe tener entre 2 y 50 caracteres.'),

    body('email')
        .trim()
        .notEmpty().withMessage('El email es requerido.')
        .isEmail().withMessage('El email no tiene un formato válido.')
        .normalizeEmail(),
        // normalizeEmail() estandariza el email (minúsculas, elimina dots en gmail, etc.)

    body('password')
    .notEmpty().withMessage('La contraseña es requerida.')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres.')
    .matches(/[A-Z]/).withMessage('La contraseña debe tener al menos una mayúscula.')
    .matches(/[0-9]/).withMessage('La contraseña debe tener al menos un número.')
    // SEGURIDAD: Contraseñas débiles son la causa #1 de cuentas comprometidas
]

const validarLogin = [
    body('email')
        .trim()
        .notEmpty().withMessage('El email es requerido.')
        .isEmail().withMessage('Email inválido.')
        .normalizeEmail(),

    body('password')
    .notEmpty().withMessage('La contraseña es requerida.')
]

// ============================================================
// ENDPOINTS
// ============================================================

// POST /api/auth/register
router.post('/register', validarRegistro, register)

// POST /api/auth/login
router.post('/login', validarLogin, login)

// GET /api/auth/me → requiere estar logueado
router.get('/me', verificarToken, getMe)

export default router