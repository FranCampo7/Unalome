import express       from 'express'
import cors          from 'cors'
import path          from 'path'
import { fileURLToPath } from 'url'

import authRoutes          from './modules/auth/auth.routes.js'
import usersRoutes         from './modules/users/users.routes.js'
import programsRoutes      from './modules/programs/programs.routes.js'
import modulesRoutes       from './modules/modules/modules.routes.js'
import submissionsRoutes   from './modules/submissions/submissions.routes.js'
import coursesRoutes       from './modules/courses/courses.routes.js'
import ordersRoutes        from './modules/orders/orders.routes.js'
import announcementsRoutes from './modules/announcements/announcements.routes.js'
import chatRoutes          from './modules/chat/chat.routes.js'
import certificatesRoutes  from './modules/certificates/certificates.routes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)

const app = express()

// CORS
app.use(cors({
    origin: [process.env.FRONTEND_URL, 'https://unalome.com', 'https://www.unalome.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}))

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => { console.log(`📨 ${req.method} ${req.path}`); next() })
}

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Rutas
app.use('/api/auth',          authRoutes)
app.use('/api/users',         usersRoutes)
app.use('/api/programs',      programsRoutes)
app.use('/api',               modulesRoutes)        // /api/programs/:id/modules y /api/modules/:id
app.use('/api/submissions',   submissionsRoutes)
app.use('/api/courses',       coursesRoutes)
app.use('/api/orders',        ordersRoutes)
app.use('/api/announcements', announcementsRoutes)
app.use('/api/chat',          chatRoutes)
app.use('/api/certificates',  certificatesRoutes)

// 404
app.use((req, res) => {
    res.status(404).json({ error: { message: `Ruta no encontrada: ${req.method} ${req.path}` } })
})

// Error handler global
// Mantiene la misma forma { error: string } que ya usan los controllers
// para sus validaciones manuales, para que el frontend no tenga que
// distinguir entre errores "manuales" y errores lanzados por los services.
app.use((err, req, res, next) => {
    console.error('❌', err.message)
    if (process.env.NODE_ENV === 'development') console.error(err.stack)
    res.status(err.statusCode || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(err.code && { code: err.code }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    })
})

export default app