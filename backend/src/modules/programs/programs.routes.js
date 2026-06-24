import { Router } from 'express'
import { body } from 'express-validator'
import * as programsController from './programs.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { soloAdmin, adminODocente } from '../../middlewares/role.middleware.js'

const router = Router()

router.use(verificarToken)

// GET    /api/programs         → todos los programas (admin ve todo, docente ve los suyos, alumno los suyos)
// GET    /api/programs/:id     → detalle de un programa con módulos
// POST   /api/programs         → crear programa (admin o docente)
// PUT    /api/programs/:id     → editar programa (admin o docente dueño)
// DELETE /api/programs/:id     → eliminar/desactivar programa (solo admin)
// GET    /api/programs/:id/alumnos → ver alumnos del programa (admin o docente dueño)

router.get('/', programsController.getAll)
router.get('/:id', programsController.getById)

router.post('/', adminODocente, [
    body('nombre').trim().notEmpty().withMessage('El nombre del programa es requerido.'),
    body('descripcion').optional().trim(),
    body('docenteId').optional().isInt().withMessage('docenteId debe ser un número.'),
], programsController.create)

router.put('/:id', adminODocente, programsController.update)
router.delete('/:id', soloAdmin, programsController.deleteProgram)
router.get('/:id/alumnos', adminODocente, programsController.getAlumnos)

export default router