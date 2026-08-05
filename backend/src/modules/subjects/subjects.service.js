// ============================================================
// SUBJECTS SERVICE — Materias dentro de un Programa
// Nivel 2 de la jerarquía: Program → Subject → Module
//
// Reglas de negocio:
//   - Solo el docente dueño del programa puede crear/editar/eliminar materias
//   - El admin puede crear/editar/eliminar en cualquier programa
//   - Los alumnos solo ven materias activas (activo: true)
//   - Eliminar una materia con módulos asociados solo la desactiva (soft-delete)
// ============================================================

import prisma from '../../config/db.js'

// ─── Helpers ────────────────────────────────────────────────

const verificarAccesoPrograma = async (programId, usuarioId, rol) => {
  const programa = await prisma.program.findUnique({
    where: { id: programId }
  })

  if (!programa || !programa.activo) {
    const error = new Error('Programa no encontrado.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'DOCENTE' && programa.docenteId !== usuarioId) {
    const error = new Error('No tenés permiso para gestionar materias de este programa.')
    error.statusCode = 403
    throw error
  }

  return programa
}

// ─── Queries ────────────────────────────────────────────────

// Listar materias de un programa
export const getSubjectsByProgram = async (programId, usuarioId, rol) => {
  // Verificar que el usuario puede ver este programa
  const programa = await prisma.program.findUnique({
    where: { id: programId },
    include: {
      enrollments: { where: { alumnoId: usuarioId } }
    }
  })

  if (!programa || !programa.activo) {
    const error = new Error('Programa no encontrado.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'ALUMNO' && programa.enrollments.length === 0) {
    const error = new Error('No tenés acceso a este programa.')
    error.statusCode = 403
    throw error
  }

  if (rol === 'DOCENTE' && programa.docenteId !== usuarioId) {
    const error = new Error('No tenés acceso a este programa.')
    error.statusCode = 403
    throw error
  }

  const whereClause = {
    programId,
    // Los alumnos solo ven materias activas
    ...(rol === 'ALUMNO' && { activo: true })
  }

  return prisma.subject.findMany({
    where: whereClause,
    orderBy: { orden: 'asc' },
    include: {
      // Incluimos conteo de módulos por materia
      _count: {
        select: {
          modules: rol === 'ALUMNO'
            ? { where: { publicado: true } }
            : true
        }
      },
      // Para docente/admin: incluimos los módulos agrupados por materia
      ...(rol !== 'ALUMNO' && {
        modules: {
          orderBy: { orden: 'asc' },
          select: { id: true, titulo: true, tipo: true, publicado: true, orden: true }
        }
      })
    }
  })
}

// Obtener una materia por ID
export const getSubjectById = async (subjectId, usuarioId, rol) => {
  const materia = await prisma.subject.findUnique({
    where: { id: subjectId },
    include: {
      program: {
        include: {
          enrollments: { where: { alumnoId: usuarioId } }
        }
      },
      modules: {
        where: rol === 'ALUMNO' ? { publicado: true } : {},
        orderBy: { orden: 'asc' }
      }
    }
  })

  if (!materia) {
    const error = new Error('Materia no encontrada.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'ALUMNO') {
    if (!materia.activo) {
      const error = new Error('Esta materia no está disponible.')
      error.statusCode = 403
      throw error
    }
    if (materia.program.enrollments.length === 0) {
      const error = new Error('No tenés acceso a esta materia.')
      error.statusCode = 403
      throw error
    }
  }

  if (rol === 'DOCENTE' && materia.program.docenteId !== usuarioId) {
    const error = new Error('No tenés acceso a esta materia.')
    error.statusCode = 403
    throw error
  }

  return materia
}

// ─── Mutations ──────────────────────────────────────────────

export const createSubject = async (programId, usuarioId, rol, data) => {
  await verificarAccesoPrograma(programId, usuarioId, rol)

  // Auto-calcular orden (al final de la lista)
  const ultima = await prisma.subject.findFirst({
    where: { programId },
    orderBy: { orden: 'desc' }
  })
  const orden = ultima ? ultima.orden + 1 : 0

  return prisma.subject.create({
    data: {
      nombre:      data.nombre,
      descripcion: data.descripcion ?? null,
      orden:       data.orden ?? orden,
      programId,
      activo:      true
    }
  })
}

export const updateSubject = async (subjectId, usuarioId, rol, data) => {
  const materia = await prisma.subject.findUnique({
    where: { id: subjectId },
    include: { program: true }
  })

  if (!materia) {
    const error = new Error('Materia no encontrada.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'DOCENTE' && materia.program.docenteId !== usuarioId) {
    const error = new Error('No podés editar esta materia.')
    error.statusCode = 403
    throw error
  }

  return prisma.subject.update({
    where: { id: subjectId },
    data: {
      ...(data.nombre      !== undefined && { nombre: data.nombre }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
      ...(data.orden       !== undefined && { orden: data.orden }),
      ...(data.activo      !== undefined && { activo: data.activo }),
    }
  })
}

export const deleteSubject = async (subjectId, usuarioId, rol) => {
  const materia = await prisma.subject.findUnique({
    where: { id: subjectId },
    include: {
      program: true,
      _count: { select: { modules: true } }
    }
  })

  if (!materia) {
    const error = new Error('Materia no encontrada.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'DOCENTE' && materia.program.docenteId !== usuarioId) {
    const error = new Error('No podés eliminar esta materia.')
    error.statusCode = 403
    throw error
  }

  // Si tiene módulos asociados → soft-delete (desactivar)
  // para no dejar módulos huérfanos sin contexto
  if (materia._count.modules > 0) {
    return prisma.subject.update({
      where: { id: subjectId },
      data: { activo: false }
    })
  }

  return prisma.subject.delete({ where: { id: subjectId } })
}

// Asignar un módulo existente a una materia
// Permite migrar módulos legacy (subjectId: null) a una materia
export const assignModuleToSubject = async (subjectId, moduleId, usuarioId, rol) => {
  const [materia, modulo] = await Promise.all([
    prisma.subject.findUnique({
      where: { id: subjectId },
      include: { program: true }
    }),
    prisma.module.findUnique({ where: { id: moduleId } })
  ])

  if (!materia) {
    const error = new Error('Materia no encontrada.')
    error.statusCode = 404
    throw error
  }

  if (!modulo) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }

  // El módulo debe pertenecer al mismo programa que la materia
  if (modulo.programId !== materia.programId) {
    const error = new Error('El módulo no pertenece a este programa.')
    error.statusCode = 400
    throw error
  }

  if (rol === 'DOCENTE' && materia.program.docenteId !== usuarioId) {
    const error = new Error('No tenés permiso para modificar esta materia.')
    error.statusCode = 403
    throw error
  }

  return prisma.module.update({
    where: { id: moduleId },
    data: { subjectId }
  })
}
