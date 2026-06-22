import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, ClipboardList, Bell, ChevronRight, Plus, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'

const DocenteDashboard = () => {
    const { usuario } = useAuth()
    const [programas, setProgramas] = useState([])
    const [loading, setLoading]     = useState(true)

    useEffect(() => {
        api.get('/programs')
        .then(({ data }) => setProgramas(data.programas))
        .catch(console.error)
        .finally(() => setLoading(false))
    }, [])

    if (loading) return <div className="page-loading"><div className="spinner" /></div>

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container">

            {/* Header */}
            <div style={{
            background: 'linear-gradient(135deg, var(--color-bg-dark), var(--color-primary))',
            borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-2xl)',
            marginBottom: 'var(--spacing-2xl)', color: 'white',
            position: 'relative', overflow: 'hidden'
            }}>
            <div style={{
                position: 'absolute', right: -40, top: -40,
                width: 180, height: 180, borderRadius: '50%',
                background: 'rgba(255,255,255,0.05)'
            }} />
            <p style={{ opacity: 0.8, marginBottom: 4, fontSize: '0.95rem' }}>Panel docente</p>
            <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: 'var(--spacing-sm)' }}>
                {usuario.nombre} {usuario.apellido} 👨‍🏫
            </h1>
            <p style={{ opacity: 0.75, fontSize: '0.95rem' }}>
                Gestionás {programas.length} programa{programas.length !== 1 ? 's' : ''}.
            </p>
            </div>

            {/* Stats */}
            <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-2xl)'
            }}>
            {[
                { label: 'Programas', valor: programas.length, icon: <BookOpen size={22} />, color: 'var(--color-primary)' },
                { label: 'Alumnos totales', valor: programas.reduce((sum, p) => sum + (p._count?.enrollments || 0), 0), icon: <Users size={22} />, color: 'var(--color-info)' },
                { label: 'Módulos totales', valor: programas.reduce((sum, p) => sum + (p._count?.modules || 0), 0), icon: <ClipboardList size={22} />, color: 'var(--color-success)' },
            ].map(stat => (
                <div key={stat.label} className="card" style={{ padding: 'var(--spacing-lg)' }}>
                <div style={{
                    width: 44, height: 44, borderRadius: 'var(--radius-md)',
                    background: `${stat.color}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: stat.color, marginBottom: 'var(--spacing-md)'
                }}>{stat.icon}</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                    {stat.valor}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{stat.label}</div>
                </div>
            ))}
            </div>

            {/* Mis programas */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Mis Programas</h2>
            </div>

            {programas.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                <BookOpen size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                <p style={{ color: 'var(--color-text-muted)' }}>No tenés programas asignados todavía.</p>
            </div>
            ) : (
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: 'var(--spacing-lg)'
            }}>
                {programas.map(prog => (
                <div key={prog.id} className="card" style={{ padding: 'var(--spacing-lg)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--spacing-md)' }}>
                    <div style={{
                        width: 44, height: 44, borderRadius: 'var(--radius-md)', flexShrink: 0,
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <BookOpen size={20} color="white" />
                    </div>
                    </div>

                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--spacing-sm)', lineHeight: 1.3 }}>
                    {prog.nombre}
                    </h3>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Users size={14} /> {prog._count?.enrollments || 0} alumnos
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <ClipboardList size={14} /> {prog._count?.modules || 0} módulos
                    </span>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                    <Link
                        to={`/docente/programas/${prog.id}`}
                        className="btn btn-outline"
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem', padding: '8px 12px' }}
                    >
                        Gestionar
                    </Link>
                    <Link
                        to={`/docente/programas/${prog.id}/entregas`}
                        className="btn btn-primary"
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem', padding: '8px 12px' }}
                    >
                        Entregas
                    </Link>
                    </div>
                </div>
                ))}
            </div>
            )}
        </div>
        </div>
    )
}

export default DocenteDashboard