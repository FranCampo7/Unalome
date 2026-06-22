import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, ShoppingBag } from 'lucide-react'
import api from '../../api/axios'

const MisCursos = () => {
    const [ordenes, setOrdenes] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/orders/mine')
        .then(({ data }) => setOrdenes(data.orders))
        .catch(console.error)
        .finally(() => setLoading(false))
    }, [])

    const confirmadas = ordenes.filter(o => o.estado === 'CONFIRMADO')
    const pendientes  = ordenes.filter(o => o.estado === 'PENDIENTE')

    if (loading) return <div className="page-loading"><div className="spinner" /></div>

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container">

            <Link to="/alumno" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)', fontSize: '0.9rem'
            }}>
            <ArrowLeft size={16} /> Volver al dashboard
            </Link>

            <h1 style={{ fontSize: '1.8rem', marginBottom: 'var(--spacing-xl)' }}>Mis Cursos Online</h1>

            {/* Cursos con acceso confirmado */}
            {confirmadas.length > 0 && (
            <div style={{ marginBottom: 'var(--spacing-2xl)' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-success)' }}>
                ✅ Con acceso
                </h2>
                <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 'var(--spacing-lg)'
                }}>
                {confirmadas.map(orden => (
                    <Link key={orden.id} to={`/cursos/${orden.course?.id}`} style={{ textDecoration: 'none' }}>
                    <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
                        <div style={{
                        height: 120,
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                        {orden.course?.imagen
                            ? <img src={orden.course.imagen} alt={orden.course.titulo}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <BookOpen size={36} color="rgba(255,255,255,0.5)" />
                        }
                        </div>
                        <div style={{ padding: 'var(--spacing-lg)' }}>
                        <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 'var(--spacing-sm)' }}>
                            {orden.course?.titulo}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            Comprado el {new Date(orden.createdAt).toLocaleDateString('es-AR')}
                            </span>
                            <span style={{
                            background: 'var(--color-success)', color: 'white',
                            padding: '4px 10px', borderRadius: 'var(--radius-full)',
                            fontSize: '0.75rem', fontWeight: 600
                            }}>Activo</span>
                        </div>
                        </div>
                    </div>
                    </Link>
                ))}
                </div>
            </div>
            )}

            {/* Órdenes pendientes de confirmación */}
            {pendientes.length > 0 && (
            <div style={{ marginBottom: 'var(--spacing-2xl)' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-warning)' }}>
                ⏳ Esperando confirmación de pago
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {pendientes.map(orden => (
                    <div key={orden.id} className="card" style={{
                    padding: 'var(--spacing-lg)',
                    display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                    borderLeft: '4px solid var(--color-warning)'
                    }}>
                    <div style={{
                        width: 48, height: 48, borderRadius: 'var(--radius-md)', flexShrink: 0,
                        background: 'rgba(217,119,6,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <ShoppingBag size={22} color="var(--color-warning)" />
                    </div>
                    <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
                        {orden.course?.titulo}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        Revisaremos tu transferencia y activaremos el acceso en las próximas 24hs hábiles.
                        </p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <p style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '1.1rem' }}>
                        ${orden.total?.toLocaleString('es-AR')}
                        </p>
                    </div>
                    </div>
                ))}
                </div>
            </div>
            )}

            {/* Sin cursos */}
            {ordenes.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                <ShoppingBag size={48} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>Todavía no compraste ningún curso</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)' }}>
                Explorá nuestro catálogo y encontrá el curso ideal para vos.
                </p>
                <Link to="/cursos" className="btn btn-primary">Ver cursos disponibles</Link>
            </div>
            )}

        </div>
        </div>
    )
}

export default MisCursos