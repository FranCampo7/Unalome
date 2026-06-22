import prisma from '../../config/db.js'

export const getByProgram = async (programId, usuarioId, rol) => {
  // Verificar acceso al programa
  if (rol === 'ALUMNO') {
    const enrollment = await prisma.enrollment.findUnique({
      where: { alumnoId_programId: { alumnoId: usuarioId, programId } }
    })
    if (!enrollment) {
      const error = new Error('No tenés acceso a este programa.')
      error.statusCode = 403
      throw error
    }
  }

  return prisma.announcement.findMany({
    where: { programId },
    include: {
      docente: { select: { nombre: true, apellido: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
}

export const create = async (docenteId, rol, { titulo, contenido, programId }) => {
  // Verificar que el docente es dueño del programa
  const programa = await prisma.program.findUnique({ where: { id: programId } })

  if (!programa) {
    const error = new Error('Programa no encontrado.')
    error.statusCode = 404
    throw error
  }

  if (rol === 'DOCENTE' && programa.docenteId !== docenteId) {
    const error = new Error('No podés publicar avisos en este programa.')
    error.statusCode = 403
    throw error
  }

  return prisma.announcement.create({
    data: { titulo, contenido, docenteId, programId }
  })
}

export const remove = async (id, docenteId, rol) => {
  const aviso = await prisma.announcement.findUnique({ where: { id } })

  if (!aviso) {
    const error = new Error('Aviso no encontrado.')
    error.statusCode = 404
    throw error
  }

  // Solo el docente que lo creó o el admin puede borrarlo
  if (rol === 'DOCENTE' && aviso.docenteId !== docenteId) {
    const error = new Error('No podés eliminar este aviso.')
    error.statusCode = 403
    throw error
  }

  return prisma.announcement.delete({ where: { id } })
}