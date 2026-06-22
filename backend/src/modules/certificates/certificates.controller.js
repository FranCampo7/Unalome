// certificates.controller.js
import * as certService from './certificates.service.js'

export const request = async (req, res, next) => {
  try {
    const programId = parseInt(req.body.programId)
    if (isNaN(programId)) return res.status(400).json({ error: 'programId inválido.' })
    const cert = await certService.requestCertificate(req.usuario.id, programId)
    res.status(201).json({ mensaje: 'Solicitud enviada. El instituto te contactará.', cert })
  } catch (error) { next(error) }
}

export const getAll = async (req, res, next) => {
  try {
    const certs = await certService.getAllCertificates(req.query.estado)
    res.json({ certs })
  } catch (error) { next(error) }
}

export const updateStatus = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const cert = await certService.updateCertificateStatus(id, req.body.estado)
    res.json({ mensaje: 'Estado actualizado.', cert })
  } catch (error) { next(error) }
}