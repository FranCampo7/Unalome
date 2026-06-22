// ============================================================
// ROLE MIDDLEWARE — Verifica que el usuario tiene el rol correcto
// ============================================================
// SIEMPRE se usa DESPUÉS de verificarToken, nunca solo.
// verificarToken garantiza que req.usuario existe.
// role.middleware verifica que ese usuario tiene el rol adecuado.
//
// Es una "higher order function" — una función que devuelve otra función.
// Esto permite parametrizarla con los roles permitidos:
//
//   router.get('/admin', verificarToken, verificarRol('ADMIN'), handler)
//   router.get('/clase', verificarToken, verificarRol('DOCENTE', 'ADMIN'), handler)
// ============================================================

export const verificarRol = (...rolesPermitidos) => {
  // rolesPermitidos es un rest parameter → agrupa todos los argumentos en un array
  // verificarRol('ADMIN', 'DOCENTE') → rolesPermitidos = ['ADMIN', 'DOCENTE']

    return (req, res, next) => {
        // req.usuario fue adjuntado por verificarToken en el middleware anterior
        if (!req.usuario) {
        // CASO LÍMITE: alguien usó verificarRol sin verificarToken antes
        return res.status(500).json({
            error: 'Error de configuración: verificarRol requiere verificarToken.'
        })
        }

        const rolUsuario = req.usuario.rol

        if (!rolesPermitidos.includes(rolUsuario)) {
        return res.status(403).json({
            error: `Acceso denegado. Se requiere rol: ${rolesPermitidos.join(' o ')}.`,
            // 403 Forbidden → "sé quién sos, pero no tenés permiso"
            rolActual: rolUsuario,
            rolesRequeridos: rolesPermitidos
        })
        }

        next()
    }
}

// Shortcuts para los casos más comunes
// En lugar de verificarRol('ADMIN') podés usar soloAdmin
export const soloAdmin   = verificarRol('ADMIN')
export const soloDocente = verificarRol('DOCENTE')
export const adminODocente = verificarRol('ADMIN', 'DOCENTE')