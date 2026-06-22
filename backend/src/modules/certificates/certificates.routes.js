// certificates.routes.js
import { Router } from 'express'
import * as certController from './certificates.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { soloAdmin, verificarRol } from '../../middlewares/role.middleware.js'

const router = Router()
router.use(verificarToken)

router.post('/',       verificarRol('ALUMNO'), certController.request)
router.get('/',        soloAdmin,              certController.getAll)
router.put('/:id',     soloAdmin,              certController.updateStatus)

export default router