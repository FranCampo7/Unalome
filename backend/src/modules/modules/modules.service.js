// ============================================================
// MODULES SERVICE — Contenido dentro de un programa
// (VIDEO / INFORMACION / TAREA)
// ============================================================

import prisma from '../../config/db.js'

// Obtener todos los módulos de un programa
export const getModulesByProgram = async (programId, usuarioId, rol) => {

  // Verificamos acceso al programa según rol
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

  // SEGURIDAD: El alumno solo accede si está inscripto
  if (rol === 'ALUMNO' && programa.enrollments.length === 0) {
    const error = new Error('No tenés acceso a este programa.')
    error.statusCode = 403
    throw error
  }

  // SEGURIDAD: El docente solo accede a sus propios programas
  if (rol === 'DOCENTE' && programa.docenteId !== usuarioId) {
    const error = new Error('No tenés acceso a este programa.')
    error.statusCode = 403
    throw error
  }

  const whereClause = {
    programId,
    // Los alumnos solo ven módulos publicados
    // Docentes y admins ven todos (publicados y borradores)
    ...(rol === 'ALUMNO' && { publicado: true })
  }

  const modulos = await prisma.module.findMany({
    where: whereClause,
    orderBy: { orden: 'asc' },
    include: {
      // Para el alumno, incluimos su progreso en cada módulo
      ...(rol === 'ALUMNO' && {
        moduleProgress: {
          where: { alumnoId: usuarioId },
        },
        submissions: {
          where: { alumnoId: usuarioId },
          select: { estado: true, calificacion: true, createdAt: true }
        }
      }),
      // Para el docente, contamos entregas pendientes
      ...(rol !== 'ALUMNO' && {
        _count: { select: { submissions: true } }
      })
    }
  })

  return modulos
}

// Obtener un módulo por ID con su contenido completo
export const getModuleById = async (moduleId, usuarioId, rol) => {
  const modulo = await prisma.module.findUnique({
    where: { id: moduleId },
    include: {
      program: {
        include: {
          enrollments: { where: { alumnoId: usuarioId } }
        }
      },
      moduleProgress: {
        where: { alumnoId: usuarioId }
      },
      submissions: {
        where: { alumnoId: usuarioId }
      }
    }
  })

  if (!modulo) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }

  // Verificar acceso al programa del módulo
  if (rol === 'ALUMNO') {
    if (!modulo.publicado) {
      const error = new Error('Este módulo no está disponible.')
      error.statusCode = 403
      throw error
    }
    if (modulo.program.enrollments.length === 0) {
      const error = new Error('No tenés acceso a este módulo.')
      error.statusCode = 403
      throw error
    }
  }

  if (rol === 'DOCENTE' && modulo.program.docenteId !== usuarioId) {
    const error = new Error('No tenés acceso a este módulo.')
    error.statusCode = 403
    throw error
  }

  return modulo
}

export const createModule = async (programId, docenteId, rol, data) => {
  // Verificar que el docente es dueño del programa
  const programa = await prisma.program.findUnique({ where: { id: programId } })

  if (!programa) {
    const error = new Error('Programa no encontrado.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'DOCENTE' && programa.docenteId !== docenteId) {
    const error = new Error('No podés agregar módulos a este programa.')
    error.statusCode = 403
    throw error
  }

  // Calculamos el orden automáticamente (al final de la lista)
  const ultimoModulo = await prisma.module.findFirst({
    where: { programId },
    orderBy: { orden: 'desc' }
  })
  const orden = ultimoModulo ? ultimoModulo.orden + 1 : 0

  return prisma.module.create({
    data: {
      titulo:      data.titulo,
      descripcion: data.descripcion,
      tipo:        data.tipo,
      videoUrl:    data.videoUrl,
      contenido:   data.contenido,
      orden:       data.orden ?? orden,
      programId,
      publicado:   data.publicado ?? false,
    }
  })
}

export const updateModule = async (moduleId, docenteId, rol, data) => {
  const modulo = await prisma.module.findUnique({
    where: { id: moduleId },
    include: { program: true }
  })

  if (!modulo) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'DOCENTE' && modulo.program.docenteId !== docenteId) {
    const error = new Error('No podés editar este módulo.')
    error.statusCode = 403
    throw error
  }

  return prisma.module.update({
    where: { id: moduleId },
    data: {
      ...(data.titulo      !== undefined && { titulo: data.titulo }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
      ...(data.videoUrl    !== undefined && { videoUrl: data.videoUrl }),
      ...(data.contenido   !== undefined && { contenido: data.contenido }),
      ...(data.orden       !== undefined && { orden: data.orden }),
      ...(data.publicado   !== undefined && { publicado: data.publicado }),
    }
  })
}

export const deleteModule = async (moduleId, docenteId, rol) => {
  const modulo = await prisma.module.findUnique({
    where: { id: moduleId },
    include: {
      program: true,
      _count: { select: { submissions: true } }
    }
  })

  if (!modulo) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }

  // ADMIN no puede eliminar módulos individuales de un programa.
  // La gestión del contenido es responsabilidad exclusiva del docente.
  if (rol === 'ADMIN') {
    const error = new Error('Los administradores no pueden eliminar módulos individuales. Esa tarea corresponde al docente a cargo.')
    error.statusCode = 403
    throw error
  }

  if (rol === 'DOCENTE' && modulo.program.docenteId !== docenteId) {
    const error = new Error('No podés eliminar este módulo.')
    error.statusCode = 403
    throw error
  }

  // CASO LÍMITE: Si hay entregas, no borramos — solo despublicamos.
  // Borrar un módulo con entregas huérfanas rompe el historial del alumno.
  if (modulo._count.submissions > 0) {
    return prisma.module.update({
      where: { id: moduleId },
      data: { publicado: false }
    })
  }

  // Borramos primero los registros de progreso que referencian este módulo
  // con RESTRICT en PostgreSQL, para evitar el error de FK.
  await prisma.moduleProgress.deleteMany({ where: { moduleId } })

  return prisma.module.delete({ where: { id: moduleId } })
}

// Marcar módulo VIDEO/INFORMACION como visto
export const markAsViewed = async (moduleId, alumnoId) => {
  const modulo = await prisma.module.findUnique({
    where: { id: moduleId },
    include: {
      program: {
        include: { enrollments: { where: { alumnoId } } }
      }
    }
  })

  if (!modulo || !modulo.publicado) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }

  // SEGURIDAD: Solo alumnos inscriptos pueden marcar como visto
  if (modulo.program.enrollments.length === 0) {
    const error = new Error('No tenés acceso a este módulo.')
    error.statusCode = 403
    throw error
  }

  // CASO LÍMITE: Las tareas no se marcan como "vistas" — se aprueban
  if (modulo.tipo === 'TAREA') {
    const error = new Error('Los módulos de tipo TAREA se completan con una entrega.')
    error.statusCode = 400
    throw error
  }

  // upsert: crea si no existe, actualiza si existe
  return prisma.moduleProgress.upsert({
    where: { alumnoId_moduleId: { alumnoId, moduleId } },
    create: { alumnoId, moduleId, visto: true },
    update: { visto: true }
  })
}

// Calcular progreso del alumno en un programa
export const getProgramProgress = async (programId, alumnoId) => {
  const modulos = await prisma.module.findMany({
    where: { programId, publicado: true },
    include: {
      moduleProgress: { where: { alumnoId } },
      submissions: {
        where: { alumnoId, estado: 'APROBADO' }
      }
    }
  })

  if (modulos.length === 0) return { porcentaje: 0, completados: 0, total: 0 }

  const completados = modulos.filter(m => {
    if (m.tipo === 'TAREA') {
      return m.submissions.length > 0 // Tiene submission aprobada
    }
    return m.moduleProgress.some(p => p.visto) // Fue marcado como visto
  })

  const porcentaje = Math.round((completados.length / modulos.length) * 100)

  return {
    porcentaje,
    completados: completados.length,
    total: modulos.length
  }
}