// chat.routes.js
import { Router } from 'express'
import * as chatController from './chat.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'

const router = Router()
router.use(verificarToken)

router.get('/',                         chatController.getMyChats)
router.get('/with/:userId',             chatController.getOrCreate)
router.post('/:chatId/messages',        chatController.sendMessage)
router.put('/:chatId/read',             chatController.markRead)

export default router