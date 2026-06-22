// ============================================================
// USERS SERVICE — CRUD de usuarios (solo Admin)
// ============================================================

import bcrypt from 'bcryptjs'
import prisma from '../../config/db.js'

// Obtener todos los usuarios con filtros opcionales
export const getAllUsers = async ({ rol, activo, search } = {}) => {
    return prisma.user.findMany({
        where: {
        // Solo aplicamos el filtro si el valor fue enviado
        ...(rol && { rol }),
        ...(activo !== undefined && { activo }),
        ...(search && {
            OR: [
            // Búsqueda por nombre, apellido o email
            { nombre:   { contains: search, mode: 'insensitive' } },
            { apellido: { contains: search, mode: 'insensitive' } },
            { email:    { contains: search, mode: 'insensitive' } },
            ]
        })
        },
        select: {
        id: true, nombre: true, apellido: true,
        email: true, rol: true, activo: true,
        avatar: true, createdAt: true,
        // SEGURIDAD: nunca devolvemos el password en ningún listado
        },
        orderBy: { createdAt: 'desc' }
    })
    }

    // Obtener un usuario por ID
    export const getUserById = async (id) => {
    const usuario = await prisma.user.findUnique({
        where: { id },
        select: {
        id: true, nombre: true, apellido: true,
        email: true, rol: true, activo: true,
        avatar: true, createdAt: true,
        // Incluimos sus enrollments para ver sus programas
        enrollments: {
            include: { program: { select: { id: true, nombre: true } } }
        }
        }
    })

    if (!usuario) {
        const error = new Error('Usuario no encontrado.')
        error.statusCode = 404
        throw error
    }

    return usuario
    }

    // Crear usuario (el admin puede crear docentes y admins directamente)
    export const createUser = async ({ nombre, apellido, email, password, rol }) => {
    const existe = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() }
    })

    if (existe) {
        const error = new Error('Ya existe un usuario con ese email.')
        error.statusCode = 409
        throw error
    }

    const passwordHash = await bcrypt.hash(password, 10)

    return prisma.user.create({
        data: {
        nombre, apellido,
        email: email.toLowerCase().trim(),
        password: passwordHash,
        rol: rol || 'ALUMNO',
        },
        select: {
        id: true, nombre: true, apellido: true,
        email: true, rol: true, createdAt: true,
        }
    })
    }

    // Actualizar usuario
    export const updateUser = async (id, { nombre, apellido, email, rol, activo }) => {
    // Verificamos que existe antes de actualizar
    const usuario = await prisma.user.findUnique({ where: { id } })
    if (!usuario) {
        const error = new Error('Usuario no encontrado.')
        error.statusCode = 404
        throw error
    }

    // CASO LÍMITE: si cambia el email, verificar que no esté tomado por otro
    if (email && email !== usuario.email) {
        const emailTomado = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() }
        })
        if (emailTomado) {
        const error = new Error('Ese email ya está en uso.')
        error.statusCode = 409
        throw error
        }
    }

    return prisma.user.update({
        where: { id },
        data: {
        // Solo actualizamos los campos que vienen en el body
        // (si nombre es undefined, Prisma lo ignora)
        ...(nombre    && { nombre }),
        ...(apellido  && { apellido }),
        ...(email     && { email: email.toLowerCase().trim() }),
        ...(rol       && { rol }),
        ...(activo !== undefined && { activo }),
        },
        select: {
        id: true, nombre: true, apellido: true,
        email: true, rol: true, activo: true,
        }
    })
    }

    // Soft delete — no borramos, desactivamos
    export const deleteUser = async (id, adminId) => {
    // CASO LÍMITE: el admin no puede desactivarse a sí mismo
    if (id === adminId) {
        const error = new Error('No podés desactivar tu propia cuenta.')
        error.statusCode = 400
        throw error
    }

    const usuario = await prisma.user.findUnique({ where: { id } })
    if (!usuario) {
        const error = new Error('Usuario no encontrado.')
        error.statusCode = 404
        throw error
    }

    return prisma.user.update({
        where: { id },
        data: { activo: false },
        select: { id: true, nombre: true, activo: true }
    })
    }

    // Enrollar alumno en un programa (acción del admin/docente)
    export const enrollAlumno = async (alumnoId, programId) => {
    // Verificamos que el alumno existe y es ALUMNO
    const alumno = await prisma.user.findUnique({ where: { id: alumnoId } })
    if (!alumno || alumno.rol !== 'ALUMNO') {
        const error = new Error('Usuario no encontrado o no es alumno.')
        error.statusCode = 404
        throw error
    }

    // Verificamos que el programa existe
    const programa = await prisma.program.findUnique({ where: { id: programId } })
    if (!programa) {
        const error = new Error('Programa no encontrado.')
        error.statusCode = 404
        throw error
    }

    // El @@unique([alumnoId, programId]) del schema atrapa duplicados
    // pero es mejor verificarlo antes para dar un mensaje claro
    const yaEnrollado = await prisma.enrollment.findUnique({
        where: { alumnoId_programId: { alumnoId, programId } }
    })

    if (yaEnrollado) {
        const error = new Error('El alumno ya está inscripto en este programa.')
        error.statusCode = 409
        throw error
    }

    return prisma.enrollment.create({
        data: { alumnoId, programId }
    })
}