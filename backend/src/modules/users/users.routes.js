import { Router } from 'express'
import { body } from 'express-validator'
import * as usersController from './users.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { soloAdmin, adminODocente } from '../../middlewares/role.middleware.js'

const router = Router()

// Todos los endpoints de usuarios requieren estar logueado
router.use(verificarToken)

// GET    /api/users          → listar usuarios (solo admin)
// GET    /api/users/:id      → ver usuario (solo admin)
// POST   /api/users          → crear usuario (solo admin)
// PUT    /api/users/:id      → actualizar usuario (solo admin)
// DELETE /api/users/:id      → desactivar usuario (solo admin)
// POST   /api/users/:id/enroll → inscribir alumno en programa (admin o docente)

router.get('/',         soloAdmin, usersController.getAll)
router.get('/:id',      soloAdmin, usersController.getById)

router.post('/', soloAdmin, [
    body('nombre').trim().notEmpty().withMessage('Nombre requerido.'),
    body('apellido').trim().notEmpty().withMessage('Apellido requerido.'),
    body('email').isEmail().withMessage('Email inválido.').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Mínimo 8 caracteres.'),
    body('rol').optional().isIn(['ADMIN', 'DOCENTE', 'ALUMNO']).withMessage('Rol inválido.'),
], usersController.create)

router.put('/:id', soloAdmin, [
    body('email').optional().isEmail().withMessage('Email inválido.'),
    body('rol').optional().isIn(['ADMIN', 'DOCENTE', 'ALUMNO']).withMessage('Rol inválido.'),
    body('activo').optional().isBoolean().withMessage('Activo debe ser true o false.'),
], usersController.update)

router.delete('/:id',        soloAdmin,      usersController.remove)
router.post('/:id/enroll',   adminODocente,  usersController.enroll)

export default router