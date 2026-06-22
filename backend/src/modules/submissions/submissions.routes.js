import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import * as submissionsController from './submissions.controller.js'
import { verificarToken } from '../../middlewares/auth.middleware.js'
import { soloDocente, verificarRol } from '../../middlewares/role.middleware.js'

const router = Router()
router.use(verificarToken)

// Configuración de Multer para archivos de entregas
const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
  cb(null, path.join(__dirname, '../../../uploads/submissions'))
  },
  filename: (req, file, cb) => {
    // Nombre único: timestamp + id usuario + extensión original
    // Evita colisiones y nombres con espacios o caracteres raros
    const ext  = path.extname(file.originalname)
    const name = `submission_${Date.now()}_${req.usuario.id}${ext}`
    cb(null, name)
  }
})

const fileFilter = (req, file, cb) => {
  // SEGURIDAD: Solo permitimos tipos de archivo seguros
  // Bloqueamos ejecutables (.exe, .sh, .php, etc.)
  const allowedTypes = [
    'application/pdf',
    'image/jpeg', 'image/png', 'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Tipo de archivo no permitido. Solo PDF, imágenes, Word y texto.'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 }
})

// POST /api/submissions/module/:moduleId  → entregar tarea (alumno)
// GET  /api/submissions/mine             → mis entregas (alumno)
// GET  /api/submissions/program/:programId/pending → pendientes (docente)
// PUT  /api/submissions/:id/review       → corregir entrega (docente)

router.post(
  '/module/:moduleId',
  verificarRol('ALUMNO'),
  upload.single('archivo'), // 'archivo' es el nombre del campo en el form
  submissionsController.create
)

router.get('/mine', verificarRol('ALUMNO'), submissionsController.getMine)
router.get('/program/:programId/pending', soloDocente, submissionsController.getPending)
router.put('/:id/review', soloDocente, submissionsController.review)

export default router