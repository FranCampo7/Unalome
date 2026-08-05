import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { BookOpen, Lock, PlayCircle, FileText, CheckCircle2, ShoppingCart } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import useCartStore from '../../store/cartStore'
import api from '../../api/axios'

const tipoIcono = (tipo) => {
    if (tipo === 'VIDEO') return <PlayCircle size={18} />
    return <FileText size={18} />
}

const CourseDetailPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { usuario, esAlumno } = useAuth()
    const addItem = useCartStore(state => state.addItem)
    const isInCart = useCartStore(state => state.isInCart)

    const [curso, setCurso]     = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError]     = useState(null)

    useEffect(() => {
        setLoading(true)
        api.get(`/courses/${id}`)
            .then(({ data }) => setCurso(data.curso))
            .catch((err) => setError(err.message || 'No se pudo cargar el curso.'))
            .finally(() => setLoading(false))
    }, [id])

    if (loading) return <div className="page-loading"><div className="spinner" /></div>

    if (error || !curso) {
        return (
            <div className="container" style={{ padding: 'var(--spacing-2xl) 0', textAlign: 'center' }}>
                <BookOpen size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                <p style={{ color: 'var(--color-text-muted)' }}>{error || 'Curso no encontrado.'}</p>
                <Link to="/cursos" className="btn btn-outline" style={{ marginTop: 'var(--spacing-lg)', display: 'inline-flex' }}>Volver a cursos</Link>
            </div>
        )
    }

    const enCarrito = isInCart(curso.id)

    const handleAgregarCarrito = () => {
        if (!usuario) {
            navigate('/login', { state: { from: `/cursos/${curso.id}` } })
            return
        }
        addItem({ id: curso.id, titulo: curso.titulo, precio: curso.precio, imagen: curso.imagen })
        navigate('/carrito')
    }

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
            <div className="container" style={{ maxWidth: 920 }}>

                {/* Hero del curso */}
                <div style={{
                    background: 'linear-gradient(135deg, var(--color-bg-dark), var(--color-primary))',
                    borderRadius: 'var(--radius-lg)', overflow: 'hidden',
                    marginBottom: 'var(--spacing-2xl)', color: 'white', position: 'relative'
                }}>
                    {curso.imagen && (
                        <img src={curso.imagen} alt={curso.titulo} style={{ width: '100%', height: 220, objectFit: 'cover', opacity: 0.4 }} />
                    )}
                    <div style={{ padding: 'var(--spacing-2xl)', position: curso.imagen ? 'absolute' : 'static', bottom: 0, left: 0, right: 0 }}>
                        <h1 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-heading)', marginBottom: 'var(--spacing-sm)' }}>
                            {curso.titulo}
                        </h1>
                        <p style={{ opacity: 0.85, maxWidth: 600 }}>{curso.descripcion}</p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 'var(--spacing-2xl)', alignItems: 'start' }}>

                    {/* Módulos */}
                    <div>
                        <h2 style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-lg)' }}>Contenido del curso</h2>

                        {curso.courseModules.length === 0 ? (
                            <div className="card" style={{ padding: 'var(--spacing-lg)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                Este curso todavía no tiene módulos cargados.
                            </div>
                        ) : (
                            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                                {curso.courseModules.map((modulo, idx) => (
                                    <div key={modulo.id} style={{
                                        display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-md)',
                                        padding: 'var(--spacing-lg)',
                                        borderBottom: idx < curso.courseModules.length - 1 ? '1px solid var(--color-border)' : 'none'
                                    }}>
                                        <div style={{
                                            width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                                            background: curso.tieneAcceso ? 'color-mix(in srgb, var(--color-primary) 18%, transparent)' : 'var(--color-border)',
                                            color: curso.tieneAcceso ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            {curso.tieneAcceso ? tipoIcono(modulo.tipo) : <Lock size={16} />}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 4 }}>
                                                {idx + 1}. {modulo.titulo}
                                            </h3>
                                            {modulo.descripcion && (
                                                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{modulo.descripcion}</p>
                                            )}
                                            {curso.tieneAcceso && modulo.tipo === 'VIDEO' && modulo.videoUrl && (
                                                <div style={{ marginTop: 'var(--spacing-md)', aspectRatio: '16/9', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                                                    <iframe
                                                        width="100%" height="100%"
                                                        src={modulo.videoUrl}
                                                        title={modulo.titulo}
                                                        allowFullScreen
                                                        style={{ border: 'none' }}
                                                    />
                                                </div>
                                            )}
                                            {curso.tieneAcceso && modulo.tipo !== 'VIDEO' && modulo.contenido && (
                                                <p style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{modulo.contenido}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sidebar de compra */}
                    <div className="card" style={{ padding: 'var(--spacing-lg)', position: 'sticky', top: 'calc(var(--navbar-height) + 16px)' }}>
                        <div style={{
                            fontFamily: 'var(--font-heading)', fontWeight: 800,
                            fontSize: '1.8rem', color: 'var(--color-primary)', marginBottom: 'var(--spacing-md)'
                        }}>
                            ${curso.precio.toLocaleString('es-AR')}
                        </div>

                        {curso.tieneAcceso ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-success)', fontWeight: 600, fontSize: '0.9rem' }}>
                                <CheckCircle2 size={18} /> Ya tenés acceso a este curso
                            </div>
                        ) : esAlumno || !usuario ? (
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 8 }}
                                onClick={handleAgregarCarrito}
                                disabled={enCarrito}
                            >
                                <ShoppingCart size={18} />
                                {enCarrito ? 'Ya está en tu carrito' : 'Agregar al carrito'}
                            </button>
                        ) : (
                            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                Iniciá sesión como alumno para comprar este curso.
                            </p>
                        )}

                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-md)' }}>
                            Acceso de por vida una vez confirmado el pago.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CourseDetailPage
