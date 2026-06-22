// courses.routes.js
import { Router } from 'express'
import { body } from 'express-validator'
import jwt from 'jsonwebtoken'
import * as coursesController from './courses.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { soloAdmin } from '../../middlewares/role.middleware.js'

const router = Router()

// Middleware opcional — si hay token lo verificamos, si no continuamos igual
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

router.get('/', tokenOpcional, coursesController.getAll)
router.get('/:id', tokenOpcional, coursesController.getById)

router.post('/', verificarToken, soloAdmin, [
  body('titulo').trim().notEmpty().withMessage('Título requerido.'),
  body('descripcion').trim().notEmpty().withMessage('Descripción requerida.'),
  body('precio').isFloat({ min: 0 }).withMessage('Precio inválido.'),
], coursesController.create)

router.put('/:id',                       verificarToken, soloAdmin, coursesController.update)
router.post('/:id/modules',              verificarToken, soloAdmin, coursesController.addModule)
router.put('/:id/modules/:moduleId',     verificarToken, soloAdmin, coursesController.updateModule)
router.delete('/:id/modules/:moduleId',  verificarToken, soloAdmin, coursesController.deleteModule)

export default router