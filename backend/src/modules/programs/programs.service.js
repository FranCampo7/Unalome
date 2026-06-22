// ============================================================
// PROGRAMS SERVICE — Programas presenciales del instituto
// ============================================================

import prisma from '../../config/db.js'

    export const getAllPrograms = async (docenteId = null) => {
    return prisma.program.findMany({
        where: {
        activo: true,
        // Si se pasa docenteId, filtramos por docente
        // (el docente solo ve SUS programas)
        ...(docenteId && { docenteId }),
        },
        include: {
        docente: { select: { id: true, nombre: true, apellido: true } },
        _count: {
            select: {
            enrollments: true, // Cantidad de alumnos
            modules: true,     // Cantidad de módulos
            }
        }
        },
        orderBy: { createdAt: 'desc' }
    })
    }

    export const getProgramById = async (id, usuarioId, rol) => {
    const programa = await prisma.program.findUnique({
        where: { id },
        include: {
        docente: { select: { id: true, nombre: true, apellido: true } },
        modules: {
            where: { publicado: true }, // Alumnos solo ven módulos publicados
            orderBy: { orden: 'asc' },
        },
        announcements: {
            orderBy: { createdAt: 'desc' },
            take: 5, // Últimos 5 avisos
        },
        enrollments: {
            where: { alumnoId: usuarioId },
            // Solo el enrollment del usuario actual (para saber si está inscripto)
        }
        }
    })

    if (!programa || !programa.activo) {
        const error = new Error('Programa no encontrado.')
        error.statusCode = 404
        throw error
    }

    // SEGURIDAD: Un alumno solo puede ver programas en los que está inscripto
    if (rol === 'ALUMNO' && programa.enrollments.length === 0) {
        const error = new Error('No tenés acceso a este programa.')
        error.statusCode = 403
        throw error
    }

    // Un docente solo puede ver sus propios programas
    if (rol === 'DOCENTE' && programa.docenteId !== usuarioId) {
        const error = new Error('No tenés acceso a este programa.')
        error.statusCode = 403
        throw error
    }

    return programa
    }

    export const createProgram = async ({ nombre, descripcion, imagen, docenteId }) => {
    return prisma.program.create({
        data: { nombre, descripcion, imagen, docenteId },
        include: {
        docente: { select: { id: true, nombre: true, apellido: true } }
        }
    })
    }

    export const updateProgram = async (id, docenteId, rol, data) => {
    const programa = await prisma.program.findUnique({ where: { id } })

    if (!programa) {
        const error = new Error('Programa no encontrado.')
        error.statusCode = 404
        throw error
    }

    // SEGURIDAD: El docente solo puede editar SUS programas
    // El admin puede editar cualquiera
    if (rol === 'DOCENTE' && programa.docenteId !== docenteId) {
        const error = new Error('No tenés permiso para editar este programa.')
        error.statusCode = 403
        throw error
    }

    return prisma.program.update({
        where: { id },
        data: {
        ...(data.nombre      && { nombre: data.nombre }),
        ...(data.descripcion && { descripcion: data.descripcion }),
        ...(data.imagen      && { imagen: data.imagen }),
        ...(data.activo !== undefined && { activo: data.activo }),
        }
    })
}

// Obtener alumnos de un programa (para el docente)
    export const getProgramAlumnos = async (programId, docenteId, rol) => {
    const programa = await prisma.program.findUnique({ where: { id: programId } })

    if (!programa) {
    const error = new Error('Programa no encontrado.')
    error.statusCode = 404
    throw error
    }

    if (rol === 'DOCENTE' && programa.docenteId !== docenteId) {
    const error = new Error('No tenés acceso a este programa.')
    error.statusCode = 403
    throw error
    }

    return prisma.enrollment.findMany({
    where: { programId },
    include: {
        alumno: {
            select: { id: true, nombre: true, apellido: true, email: true, avatar: true }
        }
        }
    })
}