import { useEffect, useState } from 'react'
import { ShoppingBag, Search, Check, X, Filter , ArrowLeft} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

const ESTADOS = ['PENDIENTE', 'CONFIRMADO', 'CANCELADO']

const estadoColor = (estado) => ({
    PENDIENTE: 'var(--color-secondary)',
    CONFIRMADO: 'var(--color-success)',
    CANCELADO: 'var(--color-text-muted)',
}[estado] || 'var(--color-text-muted)')

const OrdersManager = () => {
    const [orders, setOrders]   = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError]     = useState(null)
    const [busyId, setBusyId]   = useState(null)

    const [estadoFiltro, setEstadoFiltro] = useState('')
    const [search, setSearch] = useState('')

    // Modal confirmar
    const [confirmModal, setConfirmModal] = useState(null) // orden a confirmar
    const [comprobante, setComprobante] = useState('')
    const [alias, setAlias] = useState('')
    const [confirmError, setConfirmError] = useState(null)

    const cargarOrdenes = () => {
        setLoading(true)
        const params = {}
        if (estadoFiltro) params.estado = estadoFiltro

        api.get('/orders', { params })
            .then(({ data }) => setOrders(data.orders || []))
            .catch((err) => setError(err.message || 'No se pudieron cargar las órdenes.'))
            .finally(() => setLoading(false))
    }

    useEffect(cargarOrdenes, [estadoFiltro])

    const ordenesFiltradas = orders.filter(o => {
        if (!search) return true
        const texto = `${o.user?.nombre} ${o.user?.apellido} ${o.user?.email} ${o.course?.titulo}`.toLowerCase()
        return texto.includes(search.toLowerCase())
    })

    const abrirConfirmar = (orden) => {
        setConfirmModal(orden)
        setComprobante('')
        setAlias('')
        setConfirmError(null)
    }

    const cerrarConfirmar = () => {
        setConfirmModal(null)
        setConfirmError(null)
    }

    const confirmarOrden = async (e) => {
        e.preventDefault()
        setBusyId(confirmModal.id)
        setConfirmError(null)
        try {
            await api.put(`/orders/${confirmModal.id}/confirm`, { comprobante, alias })
            cerrarConfirmar()
            cargarOrdenes()
        } catch (err) {
            setConfirmError(err.error || err.message || 'No se pudo confirmar la orden.')
        } finally {
            setBusyId(null)
        }
    }

    const cancelarOrden = async (orden) => {
        if (!window.confirm(`¿Cancelar la orden #${orden.id} de ${orden.user?.nombre} ${orden.user?.apellido}?`)) return
        setBusyId(orden.id)
        try {
            await api.put(`/orders/${orden.id}/cancel`)
            cargarOrdenes()
        } catch (err) {
            alert(err.error || err.message || 'No se pudo cancelar la orden.')
        } finally {
            setBusyId(null)
        }
    }

    const formatFecha = (fecha) => new Date(fecha).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    const formatMoneda = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)

    const pendientesCount = orders.filter(o => o.estado === 'PENDIENTE').length

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
            <div className="container">
          {/* Volver al panel admin */}
          <Link to="/admin" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)',
            fontSize: '0.9rem', textDecoration: 'none'
          }}>
            <ArrowLeft size={16} /> Volver al panel
          </Link>

                {/* Header */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
                    <div>
                        <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', gap: 10 }}>
                            <ShoppingBag size={26} /> Órdenes
                        </h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
                            {pendientesCount > 0
                                ? `${pendientesCount} orden${pendientesCount !== 1 ? 'es' : ''} pendiente${pendientesCount !== 1 ? 's' : ''} de confirmación`
                                : 'No hay órdenes pendientes.'}
                        </p>
                    </div>
                </div>

                {/* Filtros */}
                <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)', display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-md)' }}>
                    <div style={{ flex: '1 1 220px', position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Buscar por alumno, email o curso..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <Filter size={16} color="var(--color-text-muted)" />
                        <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)}
                            style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                            <option value="">Todos los estados</option>
                            {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                        </select>
                    </div>
                </div>

                {error && (
                    <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)', borderLeft: '4px solid var(--color-danger, #c0392b)' }}>
                        <p style={{ color: 'var(--color-danger, #c0392b)' }}>{error}</p>
                    </div>
                )}

                {/* Tabla */}
                {loading ? (
                    <div className="page-loading"><div className="spinner" /></div>
                ) : ordenesFiltradas.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                        <ShoppingBag size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                        <p style={{ color: 'var(--color-text-muted)' }}>No se encontraron órdenes con esos filtros.</p>
                    </div>
                ) : (
                    <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                                    <th style={{ padding: '14px 16px' }}>#</th>
                                    <th style={{ padding: '14px 16px' }}>Alumno</th>
                                    <th style={{ padding: '14px 16px' }}>Curso</th>
                                    <th style={{ padding: '14px 16px' }}>Total</th>
                                    <th style={{ padding: '14px 16px' }}>Fecha</th>
                                    <th style={{ padding: '14px 16px' }}>Estado</th>
                                    <th style={{ padding: '14px 16px', textAlign: 'right' }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ordenesFiltradas.map(o => (
                                    <tr key={o.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '14px 16px', color: 'var(--color-text-muted)' }}>#{o.id}</td>
                                        <td style={{ padding: '14px 16px' }}>
                                            <div style={{ fontWeight: 600 }}>{o.user?.nombre} {o.user?.apellido}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{o.user?.email}</div>
                                        </td>
                                        <td style={{ padding: '14px 16px' }}>{o.course?.titulo}</td>
                                        <td style={{ padding: '14px 16px', fontWeight: 600 }}>{formatMoneda(o.total)}</td>
                                        <td style={{ padding: '14px 16px', color: 'var(--color-text-muted)' }}>{formatFecha(o.createdAt)}</td>
                                        <td style={{ padding: '14px 16px' }}>
                                            <span style={{
                                                fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px',
                                                borderRadius: 999, background: `${estadoColor(o.estado)}18`, color: estadoColor(o.estado)
                                            }}>{o.estado}</span>
                                        </td>
                                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                                            {o.estado === 'PENDIENTE' && (
                                                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                                    <button
                                                        title="Confirmar pago"
                                                        className="btn btn-primary"
                                                        style={{ padding: '6px 10px' }}
                                                        onClick={() => abrirConfirmar(o)}
                                                        disabled={busyId === o.id}
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                    <button
                                                        title="Cancelar orden"
                                                        className="btn btn-outline"
                                                        style={{ padding: '6px 10px', color: 'var(--color-danger, #c0392b)' }}
                                                        onClick={() => cancelarOrden(o)}
                                                        disabled={busyId === o.id}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Modal confirmar orden */}
                {confirmModal && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--spacing-md)'
                    }} onClick={cerrarConfirmar}>
                        <div className="card" style={{ width: '100%', maxWidth: 420, padding: 'var(--spacing-xl)' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                                <h2 style={{ fontSize: '1.2rem' }}>Confirmar orden #{confirmModal.id}</h2>
                                <button onClick={cerrarConfirmar} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <p style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.9rem' }}>
                                <strong>{confirmModal.user?.nombre} {confirmModal.user?.apellido}</strong> — {confirmModal.course?.titulo} ({formatMoneda(confirmModal.total)})
                            </p>
                            <p style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                Verificá que recibiste la transferencia antes de confirmar. Esto activa el acceso al curso y envía un email al alumno.
                            </p>

                            <form onSubmit={confirmarOrden} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Comprobante (opcional)</label>
                                    <input type="text" value={comprobante} onChange={(e) => setComprobante(e.target.value)}
                                        placeholder="Número de operación, link, etc."
                                        style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Alias usado (opcional)</label>
                                    <input type="text" value={alias} onChange={(e) => setAlias(e.target.value)}
                                        style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }} />
                                </div>

                                {confirmError && <p style={{ color: 'var(--color-danger, #c0392b)', fontSize: '0.85rem' }}>{confirmError}</p>}

                                <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                                    <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={cerrarConfirmar}>Cancelar</button>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={busyId === confirmModal.id}>
                                        {busyId === confirmModal.id ? 'Confirmando...' : 'Confirmar pago'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default OrdersManager
