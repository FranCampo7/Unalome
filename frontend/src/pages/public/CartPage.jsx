import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, ArrowRight, BookOpen, ArrowLeft } from 'lucide-react'
import useCartStore from '../../store/cartStore'
import { useAuth } from '../../context/AuthContext'

const CartPage = () => {
    const { items, removeItem, getTotal } = useCartStore()
    const { usuario } = useAuth()
    const navigate = useNavigate()

    const total = getTotal()

    const handleCheckout = () => {
        if (!usuario) {
        navigate('/login', { state: { from: '/carrito' } })
        return
        }
        navigate('/checkout')
    }

    if (items.length === 0) {
        return (
        <div style={{ padding: 'var(--spacing-3xl) 0' }}>
            <div className="container" style={{ maxWidth: 600, textAlign: 'center' }}>
            <ShoppingCart size={64} color="var(--color-border)"
                style={{ margin: '0 auto var(--spacing-xl)' }} />
            <h1 style={{ fontSize: '1.8rem', marginBottom: 'var(--spacing-md)' }}>
                Tu carrito está vacío
            </h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-2xl)' }}>
                Explorá nuestros cursos y agregá los que te interesen.
            </p>
            <Link to="/cursos" className="btn btn-primary">
                <BookOpen size={18} /> Ver cursos disponibles
            </Link>
            </div>
        </div>
        )
    }

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container" style={{ maxWidth: 800 }}>

            <Link to="/cursos" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)', fontSize: '0.9rem'
            }}>
            <ArrowLeft size={16} /> Seguir explorando
            </Link>

            <h1 style={{ fontSize: '1.8rem', marginBottom: 'var(--spacing-xl)' }}>
            Tu carrito ({items.length} curso{items.length !== 1 ? 's' : ''})
            </h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 'var(--spacing-xl)', alignItems: 'start' }}>

            {/* Lista de cursos */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {items.map(item => (
                <div key={item.id} className="card" style={{
                    padding: 'var(--spacing-lg)',
                    display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center'
                }}>
                    {/* Imagen */}
                    <div style={{
                    width: 80, height: 80, borderRadius: 'var(--radius-md)', flexShrink: 0,
                    background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'
                    }}>
                    {item.imagen
                        ? <img src={item.imagen} alt={item.titulo}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <BookOpen size={28} color="rgba(255,255,255,0.6)" />
                    }
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>
                        {item.titulo}
                    </h3>
                    <p style={{
                        fontFamily: 'var(--font-heading)', fontWeight: 800,
                        fontSize: '1.2rem', color: 'var(--color-primary)'
                    }}>
                        ${item.precio.toLocaleString('es-AR')}
                    </p>
                    </div>

                    {/* Quitar */}
                    <button
                    onClick={() => removeItem(item.id)}
                    style={{
                        width: 36, height: 36, borderRadius: 'var(--radius-md)',
                        background: 'rgba(220,38,38,0.08)', color: 'var(--color-error)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: '1px solid var(--color-border)', flexShrink: 0
                    }}
                    title="Quitar del carrito"
                    >
                    <Trash2 size={16} />
                    </button>
                </div>
                ))}
            </div>

            {/* Resumen */}
            <div className="card" style={{ padding: 'var(--spacing-xl)', position: 'sticky', top: 'calc(var(--navbar-height) + 16px)' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-lg)' }}>Resumen</h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-lg)' }}>
                {items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--color-text-muted)', flex: 1, marginRight: 8,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.titulo}
                    </span>
                    <span style={{ fontWeight: 600, flexShrink: 0 }}>
                        ${item.precio.toLocaleString('es-AR')}
                    </span>
                    </div>
                ))}
                </div>

                <div style={{
                borderTop: '1px solid var(--color-border)',
                paddingTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                <span style={{ fontWeight: 700 }}>Total</span>
                <span style={{
                    fontFamily: 'var(--font-heading)', fontWeight: 800,
                    fontSize: '1.4rem', color: 'var(--color-primary)'
                }}>
                    ${total.toLocaleString('es-AR')}
                </span>
                </div>

                {/* Info de pago */}
                <div style={{
                background: '#FEF3C7', borderRadius: 'var(--radius-md)',
                padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)',
                fontSize: '0.82rem', color: '#92400E'
                }}>
                <p style={{ fontWeight: 700, marginBottom: 4 }}>💳 Pago por transferencia</p>
                <p>Al confirmar recibirás un email con el alias de Mercado Pago y las instrucciones para completar tu compra.</p>
                </div>

                <button
                className="btn btn-primary"
                onClick={handleCheckout}
                style={{ width: '100%', justifyContent: 'center' }}
                >
                <ArrowRight size={18} /> Ir al checkout
                </button>

                {!usuario && (
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 'var(--spacing-sm)' }}>
                    Necesitás <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>iniciar sesión</Link> para comprar.
                </p>
                )}
            </div>
            </div>
        </div>
        </div>
    )
}

export default CartPage