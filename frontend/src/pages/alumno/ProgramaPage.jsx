import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Video, FileText, ClipboardList, ChevronRight, ArrowLeft, CheckCircle, Clock, XCircle, MessageCircle } from 'lucide-react'
import api from '../../api/axios'

const iconoTipo = {
    VIDEO:       <Video size={20} color="var(--color-info)" />,
    INFORMACION: <FileText size={20} color="var(--color-success)" />,
    TAREA:       <ClipboardList size={20} color="var(--color-secondary)" />,
    }

    const labelTipo = {
    VIDEO: 'Video', INFORMACION: 'Material', TAREA: 'Tarea'
    }

    const ProgramaPage = () => {
    const { id } = useParams()
    const [programa, setPrograma]   = useState(null)
    const [progress, setProgress]   = useState(null)
    const [loading, setLoading]     = useState(true)
    const [error, setError]         = useState('')

    useEffect(() => {
        const cargar = async () => {
        try {
            const [progRes, progressRes] = await Promise.all([
            api.get(`/programs/${id}`),
            api.get(`/programs/${id}/modules/progress`),
            ])
            setPrograma(progRes.data.programa)
            setProgress(progressRes.data.progress)
        } catch (err) {
            setError('No pudimos cargar el programa.')
        } finally {
            setLoading(false)
        }
        }
        cargar()
    }, [id])

    if (loading) return <div className="page-loading"><div className="spinner" /></div>
    if (error)   return (
        <div className="container" style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="error-message">{error}</div>
        </div>
    )

    const modulos = programa?.modules || []

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container">

            {/* Volver */}
            <Link to="/alumno" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)',
            fontSize: '0.9rem'
            }}>
            <ArrowLeft size={16} /> Volver al dashboard
            </Link>

            {/* Header del programa */}
            <div style={{
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-2xl)',
            marginBottom: 'var(--spacing-2xl)', color: 'white',
            position: 'relative', overflow: 'hidden'
            }}>
            <div style={{
                position: 'absolute', right: -40, top: -40,
                width: 180, height: 180, borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)'
            }} />
            <h1 style={{ fontSize: '1.6rem', marginBottom: 'var(--spacing-sm)' }}>
                {programa?.nombre}
            </h1>
            {programa?.descripcion && (
                <p style={{ opacity: 0.85, fontSize: '0.95rem', marginBottom: 'var(--spacing-lg)' }}>
                {programa.descripcion}
                </p>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
                <p style={{ opacity: 0.75, fontSize: '0.85rem' }}>
                Docente: {programa?.docente?.nombre} {programa?.docente?.apellido}
                </p>
                {programa?.docente?.id && (
                <Link
                    to={`/chat/${programa.docente.id}`}
                    className="btn"
                    style={{ background: 'rgba(255,255,255,0.15)', color: 'white', padding: '4px 12px', fontSize: '0.8rem' }}
                >
                    <MessageCircle size={14} /> Chatear con el docente
                </Link>
                )}
            </div>

            {/* Barra de progreso */}
            {progress && (
                <div style={{ marginTop: 'var(--spacing-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>Tu progreso</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                    {progress.completados}/{progress.total} módulos ({progress.porcentaje}%)
                    </span>
                </div>
                <div style={{
                    height: 8, background: 'rgba(255,255,255,0.2)',
                    borderRadius: 'var(--radius-full)', overflow: 'hidden'
                }}>
                    <div style={{
                    height: '100%', width: `${progress.porcentaje}%`,
                    background: 'white', borderRadius: 'var(--radius-full)',
                    transition: 'width 0.5s ease'
                    }} />
                </div>
                </div>
            )}
            </div>

            {/* Avisos del programa */}
            {programa?.announcements?.length > 0 && (
            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-md)' }}>📢 Avisos</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                {programa.announcements.map(aviso => (
                    <div key={aviso.id} style={{
                    background: '#FEF3C7', border: '1px solid #FCD34D',
                    borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)'
                    }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{aviso.titulo}</p>
                    <p style={{ fontSize: '0.85rem', color: '#92400E' }}>{aviso.contenido}</p>
                    <p style={{ fontSize: '0.75rem', color: '#B45309', marginTop: 6 }}>
                        {new Date(aviso.createdAt).toLocaleDateString('es-AR')}
                    </p>
                    </div>
                ))}
                </div>
            </div>
            )}

            {/* Lista de módulos */}
            <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-lg)' }}>
            Contenido del programa
            </h2>

            {modulos.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                <p style={{ color: 'var(--color-text-muted)' }}>
                Todavía no hay módulos publicados en este programa.
                </p>
            </div>
            ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {modulos.map((modulo, index) => {

                // Determinamos si el módulo está completado
                const completado = modulo.tipo === 'TAREA'
                    ? modulo.submissions?.[0]?.estado === 'APROBADO'
                    : modulo.moduleProgress?.[0]?.visto === true

                const entrega = modulo.submissions?.[0]

                return (
                    <Link
                    key={modulo.id}
                    to={`/alumno/modulos/${modulo.id}`}
                    style={{ textDecoration: 'none' }}
                    >
                    <div className="card" style={{
                        padding: 'var(--spacing-lg)',
                        display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                        borderLeft: `4px solid ${completado ? 'var(--color-success)' : 'var(--color-border)'}`,
                        opacity: 1,
                    }}>
                        {/* Número */}
                        <div style={{
                        width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                        background: completado ? 'var(--color-success)' : 'var(--color-border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: completado ? 'white' : 'var(--color-text-muted)',
                        fontWeight: 700, fontSize: '0.85rem'
                        }}>
                        {completado ? <CheckCircle size={18} /> : index + 1}
                        </div>

                        {/* Ícono de tipo */}
                        <div style={{
                        width: 40, height: 40, borderRadius: 'var(--radius-sm)', flexShrink: 0,
                        background: 'var(--color-bg)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                        {iconoTipo[modulo.tipo]}
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
                            {modulo.titulo}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                            <span style={{
                            fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px',
                            borderRadius: 'var(--radius-full)', background: 'var(--color-bg)',
                            color: 'var(--color-text-muted)'
                            }}>{labelTipo[modulo.tipo]}</span>

                            {/* Estado de entrega para tareas */}
                            {modulo.tipo === 'TAREA' && entrega && (
                            <span className={`badge badge-${
                                entrega.estado === 'APROBADO' ? 'approved' :
                                entrega.estado === 'RECHAZADO' ? 'rejected' : 'pending'
                            }`} style={{ fontSize: '0.72rem' }}>
                                {entrega.estado === 'APROBADO' ? '✓ Aprobado' :
                                entrega.estado === 'RECHAZADO' ? '✗ Rechazado' : '⏳ En revisión'}
                            </span>
                            )}
                            {modulo.tipo === 'TAREA' && !entrega && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                Sin entregar
                            </span>
                            )}
                        </div>
                        </div>

                        <ChevronRight size={18} color="var(--color-text-muted)" />
                    </div>
                    </Link>
                )
                })}
            </div>
            )}

            {/* Solicitar certificado si completó el 100% */}
            {progress?.porcentaje === 100 && (
            <div style={{
                marginTop: 'var(--spacing-2xl)',
                background: 'linear-gradient(135deg, var(--color-success), #059669)',
                borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-xl)',
                textAlign: 'center', color: 'white'
            }}>
                <CheckCircle size={40} style={{ margin: '0 auto var(--spacing-md)' }} />
                <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>¡Completaste el programa!</h3>
                <p style={{ opacity: 0.9, marginBottom: 'var(--spacing-lg)', fontSize: '0.95rem' }}>
                Ya podés solicitar tu certificado al instituto.
                </p>
                <button
                className="btn"
                style={{ background: 'white', color: 'var(--color-success)', fontWeight: 700 }}
                onClick={async () => {
                    try {
                    await api.post('/certificates', { programId: parseInt(id) })
                    alert('¡Solicitud enviada! El instituto te contactará.')
                    } catch (err) {
                    alert(err.message || 'Error al solicitar el certificado.')
                    }
                }}
                >
                Solicitar certificado
                </button>
            </div>
            )}

        </div>
        </div>
    )
}

export default ProgramaPage