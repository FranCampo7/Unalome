import { Router } from 'express'
import { body }   from 'express-validator'
import jwt from 'jsonwebtoken'
import * as subjectsController from './subjects.controller.js'
import { verificarToken }      from '../../middlewares/auth.middleware.js'
import { adminODocente }       from '../../middlewares/role.middleware.js'

const router = Router()

const tokenOpcional = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1]
    try {
      req.usuario = jwt.verify(token, process.env.JWT_SECRET)
    } catch { /* token inválido — continuamos sin usuario */ }
  }
  next()
}

// GET    /api/programs/:programId/subjects        → listar materias del programa
// POST   /api/programs/:programId/subjects        → crear materia (docente/admin)
// GET    /api/subjects/:id                        → ver materia individual
// PUT    /api/subjects/:id                        → editar materia (docente/admin)
// DELETE /api/subjects/:id                        → eliminar/desactivar (docente/admin)
// POST   /api/subjects/:id/modules                → asignar módulo a materia (docente/admin)

const validarSubject = [
  body('nombre').trim().notEmpty().withMessage('El nombre de la materia es requerido.'),
  body('descripcion').optional().isString(),
  body('orden').optional().isInt({ min: 0 }).withMessage('El orden debe ser un número positivo.'),
]

router.get('/programs/:programId/subjects',  tokenOpcional, subjectsController.getByProgram)
router.post('/programs/:programId/subjects', verificarToken, adminODocente, validarSubject, subjectsController.create)
router.get('/subjects/:id',                  tokenOpcional, subjectsController.getById)
router.put('/subjects/:id',                  verificarToken, adminODocente, subjectsController.update)
router.delete('/subjects/:id',               verificarToken, adminODocente, subjectsController.remove)
router.post('/subjects/:id/modules',         verificarToken, adminODocente, subjectsController.assignModule)

export default router
