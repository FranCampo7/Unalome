// ============================================================
// AUTH MIDDLEWARE — Verifica que el request tiene un JWT válido
// ============================================================
// Se usa en cualquier ruta que requiera estar logueado.
// Extrae el token del header, lo verifica y adjunta el usuario
// al request para que los controladores lo puedan usar.
// ============================================================

import jwt from 'jsonwebtoken'

export const verificarToken = (req, res, next) => {
  // El token viene en el header Authorization con formato:
  // "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  // split(' ')[1] extrae solo el token, descartando "Bearer "
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
        error: 'Acceso denegado. Token no proporcionado.'
        })
        // 401 Unauthorized → "no sé quién sos"
        // (diferente a 403 Forbidden → "sé quién sos pero no podés")
    }

    const token = authHeader.split(' ')[1]

    // CASO LÍMITE: token vacío ("Bearer ")
    if (!token) {
        return res.status(401).json({
        error: 'Acceso denegado. Token vacío.'
        })
    }

    try {
    // jwt.verify lanza error si:
    //   - El token fue manipulado (firma inválida)
    //   - El token expiró (exp < now)
    //   - JWT_SECRET no coincide
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Adjuntamos el payload decodificado al request
    // Los controladores acceden con req.usuario.id, req.usuario.rol
    req.usuario = decoded

    next()
    } catch (error) {
    // Diferenciamos los tipos de error para dar mensajes útiles
    if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
            error: 'Token expirado. Por favor iniciá sesión nuevamente.',
            code: 'TOKEN_EXPIRED'
            // El frontend puede detectar TOKEN_EXPIRED y redirigir al login
        })
    }

    if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
            error: 'Token inválido.',
            code: 'TOKEN_INVALID'
        })
    }

    // Error inesperado
    return res.status(500).json({
        error: 'Error al verificar el token.'
        })
    }
}