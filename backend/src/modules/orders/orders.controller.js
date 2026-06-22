import * as ordersService from './orders.service.js'

export const create = async (req, res, next) => {
  try {
    const courseId = parseInt(req.body.courseId)
    if (isNaN(courseId)) return res.status(400).json({ error: 'courseId inválido.' })
    const resultado = await ordersService.createOrder(req.usuario.id, courseId)
    res.status(201).json({ mensaje: resultado.nueva ? 'Orden creada.' : 'Orden pendiente existente.', orden: resultado.orden })
  } catch (error) { next(error) }
}

export const confirm = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const orden = await ordersService.confirmOrder(id, req.usuario.id, req.body)
    res.json({ mensaje: 'Orden confirmada. Acceso activado.', orden })
  } catch (error) { next(error) }
}

export const cancel = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const orden = await ordersService.cancelOrder(id, req.usuario.id, req.usuario.rol)
    res.json({ mensaje: 'Orden cancelada.', orden })
  } catch (error) { next(error) }
}

export const getMine = async (req, res, next) => {
  try {
    const orders = await ordersService.getMyOrders(req.usuario.id)
    res.json({ orders })
  } catch (error) { next(error) }
}

export const getAll = async (req, res, next) => {
  try {
    const { estado } = req.query
    const orders = await ordersService.getAllOrders(estado)
    res.json({ orders })
  } catch (error) { next(error) }
}