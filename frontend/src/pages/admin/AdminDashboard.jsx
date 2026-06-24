import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, BookOpen, ShoppingBag, GraduationCap, ChevronRight, ClipboardList } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'

const AdminDashboard = () => {
    const { usuario } = useAuth()
    const [usuarios, setUsuarios]   = useState([])
    const [programas, setProgramas] = useState([])
    const [loading, setLoading]     = useState(true)
    const [error, setError]         = useState(null)

    useEffect(() => {
        Promise.all([
            api.get('/users'),
            api.get('/programs'),
        ])
            .then(([usersRes, programsRes]) => {
                setUsuarios(usersRes.data.usuarios || [])
                setProgramas(programsRes.data.programas || [])
            })
            .catch((err) => setError(err.message || 'No se pudo cargar la información.'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <div className="page-loading"><div className="spinner" /></div>

    const alumnos  = usuarios.filter(u => u.rol === 'ALUMNO')
    const docentes = usuarios.filter(u => u.rol === 'DOCENTE')
    const activos  = usuarios.filter(u => u.activo)

    const accesos = [
        {
            to: '/admin/usuarios',
            icon: <Users size={22} />,
            color: 'var(--color-primary)',
            titulo: 'Usuarios',
            desc: 'Crear, editar, desactivar y enrollar alumnos.',
        },
        {
            to: '/admin/ordenes',
            icon: <ShoppingBag size={22} />,
            color: 'var(--color-secondary)',
            titulo: 'Órdenes',
            desc: 'Confirmar pagos y activar acceso a cursos.',
        },
        {
            to: '/admin/cursos',
            icon: <BookOpen size={22} />,
            color: 'var(--color-info)',
            titulo: 'Cursos',
            desc: 'Gestionar el catálogo de cursos online.',
        },
        {
            to: '/admin/programas',
            icon: <ClipboardList size={22} />,
            color: 'var(--color-success)',
            titulo: 'Programas',
            desc: 'Crear, editar y eliminar programas del instituto.',
        },
    ]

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
                    <p style={{ opacity: 0.8, marginBottom: 4, fontSize: '0.95rem' }}>Panel admin</p>
                    <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: 'var(--spacing-sm)' }}>
                        {usuario.nombre} {usuario.apellido} 🛠️
                    </h1>
                    <p style={{ opacity: 0.75, fontSize: '0.95rem' }}>
                        Vista general de la plataforma.
                    </p>
                </div>

                {error && (
                    <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)', borderLeft: '4px solid var(--color-danger, #c0392b)' }}>
                        <p style={{ color: 'var(--color-danger, #c0392b)' }}>{error}</p>
                    </div>
                )}

                {/* Stats */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-2xl)'
                }}>
                    {[
                        { label: 'Alumnos', valor: alumnos.length, icon: <GraduationCap size={22} />, color: 'var(--color-primary)' },
                        { label: 'Docentes', valor: docentes.length, icon: <Users size={22} />, color: 'var(--color-info)' },
                        { label: 'Programas', valor: programas.length, icon: <BookOpen size={22} />, color: 'var(--color-success)' },
                        { label: 'Usuarios activos', valor: activos.length, icon: <Users size={22} />, color: 'var(--color-secondary)' },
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

                {/* Accesos rápidos */}
                <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-lg)' }}>Gestión</h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                    gap: 'var(--spacing-lg)'
                }}>
                    {accesos.map(item => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className="card"
                            style={{
                                padding: 'var(--spacing-lg)', display: 'flex',
                                alignItems: 'flex-start', gap: 'var(--spacing-md)',
                                textDecoration: 'none', color: 'inherit'
                            }}
                        >
                            <div style={{
                                width: 44, height: 44, borderRadius: 'var(--radius-md)', flexShrink: 0,
                                background: `${item.color}18`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: item.color
                            }}>{item.icon}</div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>{item.titulo}</h3>
                                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{item.desc}</p>
                            </div>
                            <ChevronRight size={18} color="var(--color-text-muted)" />
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard
