// ============================================================
// AUTH SERVICE — Lógica de negocio de autenticación
// ============================================================
// El patrón routes → controller → service separa responsabilidades:
//   routes.js     → define URLs y aplica middlewares
//   controller.js → maneja req/res, valida input, llama al service
//   service.js    → lógica de negocio pura, sin conocer req/res
//
// El service no sabe nada de HTTP. Solo recibe datos, opera,
// y devuelve resultados o lanza errores.
// Esto lo hace testeable de forma independiente.
// ============================================================

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../../config/db.js'

// ============================================================
// REGISTER
// ============================================================
export const registerService = async ({ nombre, apellido, email, password }) => {

  // SEGURIDAD: Verificar si el email ya existe ANTES de hashear
  // (el hash es costoso computacionalmente — no lo hacemos si no es necesario)
    const usuarioExistente = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() }
        // toLowerCase + trim → evita duplicados por capitalización o espacios
        // "Usuario@gmail.com" y "usuario@gmail.com" serían el mismo email
    })

    if (usuarioExistente) {
        const error = new Error('Ya existe una cuenta con ese email.')
        error.statusCode = 409 // Conflict
        throw error
    }

    // Hasheamos la contraseña con bcrypt
    // El "10" es el número de "salt rounds" — cuántas veces se aplica el algoritmo
    // Más alto = más seguro pero más lento
    // 10 es el estándar recomendado: ~100ms por hash (suficiente para hacer
    // ataques de fuerza bruta inviables, no tan lento para el usuario)
    const passwordHash = await bcrypt.hash(password, 10)

    // Creamos el usuario en la DB
    const nuevoUsuario = await prisma.user.create({
        data: {
        nombre,
        apellido,
        email: email.toLowerCase().trim(),
        password: passwordHash,
        rol: 'ALUMNO', // Por defecto siempre ALUMNO — el admin asigna otros roles
        },
        // select → devuelve SOLO estos campos, nunca el password
        select: {
        id: true,
        nombre: true,
        apellido: true,
        email: true,
        rol: true,
        createdAt: true,
    }
    })

    // Generamos el JWT inmediatamente después del registro
    // (el usuario queda logueado sin tener que hacer login por separado)
    const token = generarToken(nuevoUsuario)

    return { usuario: nuevoUsuario, token }
}

// ============================================================
// LOGIN
// ============================================================
export const loginService = async ({ email, password }) => {

  // Buscamos el usuario por email
  // Acá SÍ incluimos el password (necesitamos compararlo)
    const usuario = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() }
    })

    // SEGURIDAD CRÍTICA: Mensaje de error genérico
    // No decimos "el email no existe" ni "la contraseña es incorrecta"
    // por separado — eso le da información a un atacante sobre
    // qué parte está mal. Siempre el mismo mensaje para ambos casos.
    if (!usuario) {
    const error = new Error('Credenciales inválidas.')
    error.statusCode = 401
    throw error
    }

    // SEGURIDAD: Verificar cuenta activa ANTES de comparar contraseña
    // Si el admin desactivó la cuenta, no tiene sentido ni verificar el password
    if (!usuario.activo) {
        const error = new Error('Tu cuenta está desactivada. Contactá al instituto.')
        error.statusCode = 403
        throw error
    }

    // Comparamos la contraseña ingresada con el hash guardado
    // bcrypt.compare es resistente a timing attacks — siempre tarda
    // el mismo tiempo sin importar si la contraseña está bien o mal
    const passwordValido = await bcrypt.compare(password, usuario.password)

    if (!passwordValido) {
    // Mismo mensaje que "usuario no encontrado" — por seguridad
    const error = new Error('Credenciales inválidas.')
    error.statusCode = 401
    throw error
    }

    // Generamos el JWT con los datos que necesita el frontend
    const token = generarToken(usuario)

    // Devolvemos el usuario SIN el password
    const { password: _, ...usuarioSinPassword } = usuario
    // El "_" es convención para "variable que no uso pero debo desestructurar"

    return { usuario: usuarioSinPassword, token }
}

// ============================================================
// HELPER: Generar JWT
// Función privada del service — no se exporta
// ============================================================
const generarToken = (usuario) => {
    return jwt.sign(
        {
        // Payload del token — lo que viaja dentro del JWT
        // IMPORTANTE: No pongas datos sensibles acá (passwords, DNI, etc.)
        // El payload es visible para cualquiera que tenga el token
        // (solo la FIRMA es secreta)
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol,
        nombre: usuario.nombre,
        },
        process.env.JWT_SECRET,
        {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        // SEGURIDAD: El token expira. Sin expiración, un token robado
        // sería válido para siempre.
        }
    )
}