import { Router } from 'express'
import { body } from 'express-validator'
import * as modulesController from './modules.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { adminODocente, verificarRol } from '../../middlewares/role.middleware.js'

const router = Router()

router.use(verificarToken)

// GET  /api/programs/:programId/modules         → listar módulos del programa
// GET  /api/programs/:programId/modules/progress → progreso del alumno
// POST /api/programs/:programId/modules         → crear módulo (docente/admin)
// GET  /api/modules/:id                         → ver módulo individual
// PUT  /api/modules/:id                         → editar módulo
// DELETE /api/modules/:id                       → eliminar módulo
// POST /api/modules/:id/viewed                  → marcar como visto (alumno)

const validarModulo = [
  body('titulo').trim().notEmpty().withMessage('El título es requerido.'),
  body('tipo')
    .isIn(['VIDEO', 'INFORMACION', 'TAREA'])
    .withMessage('Tipo inválido. Debe ser VIDEO, INFORMACION o TAREA.'),
  body('videoUrl')
    .if(body('tipo').equals('VIDEO'))
    .notEmpty().withMessage('videoUrl es requerido para módulos de tipo VIDEO.')
    .isURL().withMessage('videoUrl debe ser una URL válida.'),
]

router.get('/programs/:programId/modules', modulesController.getByProgram)
router.get('/programs/:programId/modules/progress', verificarRol('ALUMNO'), modulesController.getProgress)
router.post('/programs/:programId/modules', adminODocente, validarModulo, modulesController.create)
router.get('/modules/:id', modulesController.getById)
router.put('/modules/:id', adminODocente, modulesController.update)
router.delete('/modules/:id', adminODocente, modulesController.remove)
router.post('/modules/:id/viewed', verificarRol('ALUMNO'), modulesController.markViewed)

export default router