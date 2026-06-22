import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Clock, XCircle, ClipboardList } from 'lucide-react'
import api from '../../api/axios'

const MisEntregas = () => {
    const [entregas, setEntregas] = useState([])
    const [loading, setLoading]   = useState(true)
    const [filtro, setFiltro]     = useState('TODAS')
    useEffect(() => {
        api.get('/submissions/mine')
        .then(({ data }) => setEntregas(data.submissions))
        .catch(console.error)
        .finally(() => setLoading(false))
    }, [])

    const filtradas = filtro === 'TODAS'
        ? entregas
        : entregas.filter(e => e.estado === filtro)

    const conteo = {
        TODAS:     entregas.length,
        PENDIENTE: entregas.filter(e => e.estado === 'PENDIENTE').length,
        APROBADO:  entregas.filter(e => e.estado === 'APROBADO').length,
        RECHAZADO: entregas.filter(e => e.estado === 'RECHAZADO').length,
    }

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

            <h1 style={{ fontSize: '1.8rem', marginBottom: 'var(--spacing-xl)' }}>Mis Entregas</h1>

            {/* Filtros */}
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-xl)', flexWrap: 'wrap' }}>
            {[
                { key: 'TODAS',     label: 'Todas',     color: 'var(--color-text-muted)' },
                { key: 'PENDIENTE', label: 'Pendientes', color: 'var(--color-warning)' },
                { key: 'APROBADO',  label: 'Aprobadas',  color: 'var(--color-success)' },
                { key: 'RECHAZADO', label: 'Rechazadas', color: 'var(--color-error)' },
            ].map(f => (
                <button
                key={f.key}
                onClick={() => setFiltro(f.key)}
                style={{
                    padding: '8px 16px', borderRadius: 'var(--radius-full)',
                    border: `2px solid ${filtro === f.key ? f.color : 'var(--color-border)'}`,
                    background: filtro === f.key ? `${f.color}15` : 'white',
                    color: filtro === f.key ? f.color : 'var(--color-text-muted)',
                    fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                    transition: 'var(--transition)'
                }}
                >
                {f.label} ({conteo[f.key]})
                </button>
            ))}
            </div>

            {/* Lista */}
            {filtradas.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                <ClipboardList size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                <p style={{ color: 'var(--color-text-muted)' }}>No hay entregas en esta categoría.</p>
            </div>
            ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {filtradas.map(entrega => (
                <Link
                    key={entrega.id}
                    to={`/alumno/modulos/${entrega.module?.id}`}
                    style={{ textDecoration: 'none' }}
                >
                    <div className="card" style={{
                    padding: 'var(--spacing-lg)',
                    display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                    borderLeft: `4px solid ${
                        entrega.estado === 'APROBADO'  ? 'var(--color-success)' :
                        entrega.estado === 'RECHAZADO' ? 'var(--color-error)'   :
                        'var(--color-warning)'
                    }`
                    }}>
                    {/* Ícono estado */}
                    <div style={{ flexShrink: 0 }}>
                        {entrega.estado === 'APROBADO'  && <CheckCircle size={24} color="var(--color-success)" />}
                        {entrega.estado === 'RECHAZADO' && <XCircle size={24} color="var(--color-error)" />}
                        {entrega.estado === 'PENDIENTE' && <Clock size={24} color="var(--color-warning)" />}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
                        {entrega.module?.titulo}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {entrega.module?.program?.nombre}
                        </p>
                        {entrega.feedback && (
                        <p style={{
                            fontSize: '0.82rem', marginTop: 6,
                            color: entrega.estado === 'APROBADO' ? 'var(--color-success)' : 'var(--color-error)',
                            fontStyle: 'italic'
                        }}>
                            "{entrega.feedback}"
                        </p>
                        )}
                    </div>

                    {/* Derecha */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span className={`badge badge-${
                        entrega.estado === 'APROBADO'  ? 'approved' :
                        entrega.estado === 'RECHAZADO' ? 'rejected' : 'pending'
                        }`}>
                        {entrega.estado === 'APROBADO'  ? 'Aprobado' :
                        entrega.estado === 'RECHAZADO' ? 'Rechazado' : 'Pendiente'}
                        </span>
                        {entrega.calificacion && (
                        <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-primary)', marginTop: 4 }}>
                            {entrega.calificacion}
                        </p>
                        )}
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                        {new Date(entrega.updatedAt).toLocaleDateString('es-AR')}
                        </p>
                    </div>
                    </div>
                </Link>
                ))}
            </div>
            )}
        </div>
        </div>
    )
}

export default MisEntregas