// ============================================================
// COURSES SERVICE — Cursos online a la venta
// ============================================================

import prisma from '../../config/db.js'

export const getAllCourses = async (soloPublicados = true) => {
  return prisma.course.findMany({
    where: { ...(soloPublicados && { publicado: true }) },
    include: {
      _count: { select: { courseModules: true, orders: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
}

export const getCourseById = async (id, usuarioId = null, rol = null) => {
  const curso = await prisma.course.findUnique({
    where: { id },
    include: {
      courseModules: {
        where: { publicado: true },
        orderBy: { orden: 'asc' }
      },
      // Verificamos si el usuario ya compró el curso
      ...(usuarioId && {
        orders: {
          where: { userId: usuarioId, estado: 'CONFIRMADO' }
        }
      })
    }
  })

  if (!curso) {
    const error = new Error('Curso no encontrado.')
    error.statusCode = 404
    throw error
  }

  // Si el curso no está publicado, solo el admin puede verlo
  if (!curso.publicado && rol !== 'ADMIN') {
    const error = new Error('Curso no disponible.')
    error.statusCode = 404
    throw error
  }

  // Adjuntamos si el usuario tiene acceso (compró el curso)
  const tieneAcceso = usuarioId
    ? curso.orders?.length > 0
    : false

  // Si no tiene acceso, ocultamos el contenido de los módulos
  const modulosConAcceso = curso.courseModules.map(m => ({
    id: m.id,
    titulo: m.titulo,
    descripcion: m.descripcion,
    tipo: m.tipo,
    orden: m.orden,
    // Solo mostramos el contenido real si tiene acceso
    ...(tieneAcceso && { videoUrl: m.videoUrl, contenido: m.contenido })
  }))

  return { ...curso, courseModules: modulosConAcceso, tieneAcceso }
}

export const createCourse = async (data) => {
  return prisma.course.create({
    data: {
      titulo:      data.titulo,
      descripcion: data.descripcion,
      precio:      parseFloat(data.precio),
      imagen:      data.imagen,
      publicado:   data.publicado ?? false,
    }
  })
}

export const updateCourse = async (id, data) => {
  const curso = await prisma.course.findUnique({ where: { id } })
  if (!curso) {
    const error = new Error('Curso no encontrado.')
    error.statusCode = 404
    throw error
  }

  return prisma.course.update({
    where: { id },
    data: {
      ...(data.titulo      !== undefined && { titulo: data.titulo }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
      ...(data.precio      !== undefined && { precio: parseFloat(data.precio) }),
      ...(data.imagen      !== undefined && { imagen: data.imagen }),
      ...(data.publicado   !== undefined && { publicado: data.publicado }),
    }
  })
}

// CRUD de módulos del curso (CourseModule)
export const addCourseModule = async (courseId, data) => {
  const curso = await prisma.course.findUnique({ where: { id: courseId } })
  if (!curso) {
    const error = new Error('Curso no encontrado.')
    error.statusCode = 404
    throw error
  }

  const ultimo = await prisma.courseModule.findFirst({
    where: { courseId },
    orderBy: { orden: 'desc' }
  })

  return prisma.courseModule.create({
    data: {
      titulo:      data.titulo,
      descripcion: data.descripcion,
      tipo:        data.tipo,
      videoUrl:    data.videoUrl,
      contenido:   data.contenido,
      orden:       data.orden ?? (ultimo ? ultimo.orden + 1 : 0),
      courseId,
      publicado:   data.publicado ?? false,
    }
  })
}

export const updateCourseModule = async (moduleId, data) => {
  const modulo = await prisma.courseModule.findUnique({ where: { id: moduleId } })
  if (!modulo) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }

  return prisma.courseModule.update({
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

export const deleteCourseModule = async (moduleId) => {
  const modulo = await prisma.courseModule.findUnique({ where: { id: moduleId } })
  if (!modulo) {
    const error = new Error('Módulo no encontrado.')
    error.statusCode = 404
    throw error
  }
  return prisma.courseModule.delete({ where: { id: moduleId } })
}