import { Router } from 'express'
import * as ordersController from './orders.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { soloAdmin } from '../../middlewares/role.middleware.js'

const router = Router()
router.use(verificarToken)

// POST /api/orders               → crear orden (alumno)
// GET  /api/orders/mine          → mis órdenes (alumno)
// GET  /api/orders               → todas las órdenes (admin)
// PUT  /api/orders/:id/confirm   → confirmar pago (admin)
// PUT  /api/orders/:id/cancel    → cancelar orden (alumno o admin)

router.post('/',                 ordersController.create)
router.get('/mine',              ordersController.getMine)
router.get('/',    soloAdmin,    ordersController.getAll)
router.put('/:id/confirm', soloAdmin, ordersController.confirm)
router.put('/:id/cancel',        ordersController.cancel)

export default router