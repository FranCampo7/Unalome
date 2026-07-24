import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Copy, CheckCircle2, ShoppingBag, AlertTriangle, ArrowLeft } from 'lucide-react'
import useCartStore from '../../store/cartStore'
import api from '../../api/axios'

const ALIAS_TRANSFERENCIA = import.meta.env.VITE_ALIAS_TRANSFERENCIA || 'UNALOME.INSTITUTO'

const CheckoutPage = () => {
    const navigate = useNavigate()
    const items    = useCartStore(state => state.items)
    const getTotal = useCartStore(state => state.getTotal)
    const clearCart = useCartStore(state => state.clearCart)

    const [procesando, setProcesando] = useState(false)
    const [error, setError]           = useState(null)
    const [ordenesCreadas, setOrdenesCreadas] = useState(false)
    const [copiado, setCopiado]       = useState(false)

    const total = getTotal()

    const copiarAlias = () => {
        navigator.clipboard.writeText(ALIAS_TRANSFERENCIA)
        setCopiado(true)
        setTimeout(() => setCopiado(false), 2000)
    }

    const confirmarCompra = async () => {
        setProcesando(true)
        setError(null)
        try {
            await Promise.all(items.map(item => api.post('/orders', { courseId: item.id })))
            clearCart()
            setOrdenesCreadas(true)
        } catch (err) {
            setError(err.message || 'No se pudo procesar la compra. Intentá de nuevo.')
        } finally {
            setProcesando(false)
        }
    }

    // ── Pantalla de éxito ──
    if (ordenesCreadas) {
        return (
            <div style={{ padding: 'var(--spacing-2xl) 0' }}>
                <div className="container" style={{ maxWidth: 520 }}>
                    <div className="card" style={{ padding: 'var(--spacing-2xl)', textAlign: 'center' }}>
                        <CheckCircle2 size={52} color="var(--color-success)" style={{ margin: '0 auto var(--spacing-lg)' }} />
                        <h1 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-heading)', marginBottom: 'var(--spacing-sm)' }}>
                            ¡Orden generada!
                        </h1>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)' }}>
                            Realizá la transferencia al siguiente alias y tu acceso se activará dentro de las 24hs hábiles una vez que confirmemos el pago.
                        </p>

                        <div style={{ background: 'var(--color-bg-light,#f5f5f5)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)', textAlign: 'left' }}>
                            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>Alias de transferencia</p>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                                <strong style={{ fontSize: '1.15rem', letterSpacing: 1 }}>{ALIAS_TRANSFERENCIA}</strong>
                                <button onClick={copiarAlias} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                                    <Copy size={14} /> {copiado ? '¡Copiado!' : 'Copiar'}
                                </button>
                            </div>
                        </div>

                        <Link to="/alumno/cursos" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', display: 'flex' }}>
                            Ver mis órdenes
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    // ── Carrito vacío (entró directo sin items) ──
    if (items.length === 0) {
        return (
            <div className="container" style={{ padding: 'var(--spacing-2xl) 0', textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
                <ShoppingBag size={44} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                <h2 style={{ marginBottom: 'var(--spacing-sm)' }}>No hay nada para pagar</h2>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)' }}>
                    Tu carrito está vacío.
                </p>
                <Link to="/cursos" className="btn btn-primary" style={{ display: 'inline-flex' }}>Ver cursos</Link>
            </div>
        )
    }

    // ── Resumen + confirmación ──
    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
            <div className="container" style={{ maxWidth: 560 }}>

                <Link to="/carrito" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)', fontSize: '0.9rem' }}>
                    <ArrowLeft size={16} /> Volver al carrito
                </Link>

                <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-heading)', marginBottom: 'var(--spacing-xl)' }}>
                    Checkout
                </h1>

                {/* Resumen de items */}
                <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)' }}>
                    <h2 style={{ fontSize: '1rem', marginBottom: 'var(--spacing-md)' }}>Resumen de tu compra</h2>
                    {items.map(item => (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '0.9rem', borderBottom: '1px solid var(--color-border)' }}>
                            <span style={{ color: 'var(--color-text-muted)' }}>{item.titulo}</span>
                            <span style={{ fontWeight: 600 }}>${item.precio.toLocaleString('es-AR')}</span>
                        </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--spacing-md)', fontWeight: 700 }}>
                        <span>Total</span>
                        <span style={{ color: 'var(--color-primary)', fontSize: '1.1rem' }}>${total.toLocaleString('es-AR')}</span>
                    </div>
                </div>

                {/* Aviso de transferencia */}
                <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)', display: 'flex', gap: 'var(--spacing-md)', alignItems: 'flex-start' }}>
                    <AlertTriangle size={20} color="var(--color-secondary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                        <p style={{ fontWeight: 600, marginBottom: 4 }}>Pago por transferencia bancaria</p>
                        <p>Al confirmar se genera la orden. Te mostramos el alias para transferir y activamos tu acceso cuando recibamos el pago (máx. 24hs hábiles).</p>
                    </div>
                </div>

                {error && (
                    <div className="card" style={{ padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)', borderLeft: '4px solid var(--color-danger,#c0392b)' }}>
                        <p style={{ color: 'var(--color-danger,#c0392b)', fontSize: '0.9rem' }}>{error}</p>
                    </div>
                )}

                <button
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center', display: 'flex', fontSize: '1rem', padding: '14px' }}
                    onClick={confirmarCompra}
                    disabled={procesando}
                >
                    {procesando ? 'Generando orden...' : 'Confirmar compra'}
                </button>
            </div>
        </div>
    )
}

export default CheckoutPage
