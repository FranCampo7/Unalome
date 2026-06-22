import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, ClipboardList, ShoppingBag, Bell, ChevronRight, CheckCircle, Clock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'

const AlumnoDashboard = () => {
    const { usuario } = useAuth()
    const [programas, setProgramas]       = useState([])
    const [entregas, setEntregas]         = useState([])
    const [avisos, setAvisos]             = useState([])
    const [loading, setLoading]           = useState(true)

    useEffect(() => {
        const cargarDatos = async () => {
        try {
            const [progRes, entRes] = await Promise.all([
            api.get('/programs'),
            api.get('/submissions/mine'),
            ])
            setProgramas(progRes.data.programas)
            setEntregas(entRes.data.submissions)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
        }
        cargarDatos()
    }, [])

    const entregasPendientes = entregas.filter(e => e.estado === 'PENDIENTE').length
    const entregasAprobadas  = entregas.filter(e => e.estado === 'APROBADO').length

    if (loading) return (
        <div className="page-loading"><div className="spinner" /></div>
    )

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container">

            {/* Header de bienvenida */}
            <div style={{
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-2xl)',
            marginBottom: 'var(--spacing-2xl)', color: 'white',
            position: 'relative', overflow: 'hidden'
            }}>
            <div style={{
                position: 'absolute', right: -40, top: -40,
                width: 200, height: 200, borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)'
            }} />
            <p style={{ opacity: 0.85, marginBottom: 4, fontSize: '0.95rem' }}>Bienvenido de vuelta,</p>
            <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: 'var(--spacing-sm)' }}>
                {usuario.nombre} {usuario.apellido} 👋
            </h1>
            <p style={{ opacity: 0.8, fontSize: '0.95rem' }}>
                {programas.length > 0
                ? `Estás inscripto en ${programas.length} programa${programas.length > 1 ? 's' : ''}.`
                : 'Todavía no estás inscripto en ningún programa.'
                }
            </p>
            </div>

            {/* Stats rápidas */}
            <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 'var(--spacing-lg)',
            marginBottom: 'var(--spacing-2xl)'
            }}>
            {[
                { label: 'Programas', valor: programas.length, icon: <BookOpen size={22} />, color: 'var(--color-primary)' },
                { label: 'Entregas pendientes', valor: entregasPendientes, icon: <Clock size={22} />, color: 'var(--color-warning)' },
                { label: 'Entregas aprobadas', valor: entregasAprobadas, icon: <CheckCircle size={22} />, color: 'var(--color-success)' },
                { label: 'Total entregas', valor: entregas.length, icon: <ClipboardList size={22} />, color: 'var(--color-info)' },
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

            <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--spacing-xl)'
            }}>

            {/* Mis programas */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                <h2 style={{ fontSize: '1.25rem' }}>Mis Programas</h2>
                </div>

                {programas.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                    <BookOpen size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                    No estás inscripto en ningún programa todavía.
                    </p>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: 8 }}>
                    Contactá al instituto para inscribirte.
                    </p>
                </div>
                ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    {programas.map(prog => (
                    <Link key={prog.id} to={`/alumno/programas/${prog.id}`} style={{ textDecoration: 'none' }}>
                        <div className="card" style={{ padding: 'var(--spacing-lg)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                        <div style={{
                            width: 48, height: 48, borderRadius: 'var(--radius-md)', flexShrink: 0,
                            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <BookOpen size={22} color="white" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4, 
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {prog.nombre}
                            </p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {prog.docente?.nombre} {prog.docente?.apellido}
                            </p>
                        </div>
                        <ChevronRight size={18} color="var(--color-text-muted)" />
                        </div>
                    </Link>
                    ))}
                </div>
                )}
            </div>

            {/* Accesos rápidos */}
            <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-lg)' }}>Accesos rápidos</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {[
                    { to: '/alumno/entregas', icon: <ClipboardList size={20} />, label: 'Mis entregas', desc: 'Ver el estado de todas tus tareas', color: 'var(--color-primary)' },
                    { to: '/alumno/cursos', icon: <ShoppingBag size={20} />, label: 'Mis cursos', desc: 'Cursos online que compraste', color: 'var(--color-secondary)' },
                    { to: '/cursos', icon: <BookOpen size={20} />, label: 'Explorar cursos', desc: 'Ver todos los cursos disponibles', color: 'var(--color-info)' },
                ].map(item => (
                    <Link key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
                    <div className="card" style={{ padding: 'var(--spacing-lg)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                        <div style={{
                        width: 44, height: 44, borderRadius: 'var(--radius-md)', flexShrink: 0,
                        background: `${item.color}18`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: item.color
                        }}>{item.icon}</div>
                        <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 2 }}>{item.label}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{item.desc}</p>
                        </div>
                        <ChevronRight size={18} color="var(--color-text-muted)" />
                    </div>
                    </Link>
                ))}
                </div>

                {/* Últimas entregas */}
                {entregas.length > 0 && (
                <div style={{ marginTop: 'var(--spacing-xl)' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: 'var(--spacing-md)' }}>Últimas entregas</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                    {entregas.slice(0, 3).map(entrega => (
                        <div key={entrega.id} className="card" style={{ padding: 'var(--spacing-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{entrega.module?.titulo}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{entrega.module?.program?.nombre}</p>
                        </div>
                        <span className={`badge badge-${
                            entrega.estado === 'APROBADO' ? 'approved' :
                            entrega.estado === 'RECHAZADO' ? 'rejected' : 'pending'
                        }`}>
                            {entrega.estado === 'APROBADO' ? 'Aprobado' :
                            entrega.estado === 'RECHAZADO' ? 'Rechazado' : 'Pendiente'}
                        </span>
                        </div>
                    ))}
                    </div>
                </div>
                )}
            </div>
            </div>
        </div>
        </div>
    )
}

export default AlumnoDashboard