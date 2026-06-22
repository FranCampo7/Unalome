import * as submissionsService from './submissions.service.js'

export const create = async (req, res, next) => {
  try {
    const moduleId = parseInt(req.params.moduleId)
    if (isNaN(moduleId)) return res.status(400).json({ error: 'ID inválido.' })

    // archivoUrl viene de multer si subió archivo,
    // o del body si mandó una URL directamente
    const archivoUrl = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.archivoUrl

    const submission = await submissionsService.createSubmission(
      moduleId,
      req.usuario.id,
      { contenido: req.body.contenido, archivoUrl }
    )
    res.status(201).json({ mensaje: 'Entrega recibida.', submission })
  } catch (error) { next(error) }
}

export const review = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const { estado, feedback, calificacion } = req.body
    const submission = await submissionsService.reviewSubmission(
      id, req.usuario.id, { estado, feedback, calificacion }
    )
    res.json({ mensaje: 'Entrega revisada.', submission })
  } catch (error) { next(error) }
}

export const getPending = async (req, res, next) => {
  try {
    const programId = parseInt(req.params.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'ID inválido.' })
    const submissions = await submissionsService.getPendingSubmissions(programId, req.usuario.id)
    res.json({ submissions })
  } catch (error) { next(error) }
}

export const getMine = async (req, res, next) => {
  try {
    const submissions = await submissionsService.getMySubmissions(req.usuario.id)
    res.json({ submissions })
  } catch (error) { next(error) }
}