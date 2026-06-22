// announcements.routes.js
import { Router } from 'express'
import * as announcementsController from './announcements.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { adminODocente } from '../../middlewares/role.middleware.js'

const router = Router()
router.use(verificarToken)

router.get('/program/:programId',  announcementsController.getByProgram)
router.post('/',     adminODocente, announcementsController.create)
router.delete('/:id', adminODocente, announcementsController.remove)

export default router