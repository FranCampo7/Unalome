import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle, XCircle, FileText, Download, MessageCircle } from 'lucide-react'
import api from '../../api/axios'

// El backend sirve /uploads fuera de /api. En dev, Vite proxea ambos
// a localhost:3001 (ver vite.config.js), así que basta una ruta relativa.
// En producción, VITE_API_URL apunta a ".../api" — le sacamos el sufijo
// para obtener el origen del backend donde también vive /uploads.
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '')

const EntregasReview = () => {
    const { id: programId } = useParams()
    const [submissions, setSubmissions] = useState([])
    const [loading, setLoading]         = useState(true)
    const [selected, setSelected]       = useState(null)
    const [feedback, setFeedback]       = useState('')
    const [calificacion, setCalificacion] = useState('')
    const [enviando, setEnviando]       = useState(false)
    const [error, setError]             = useState('')
    const [ok, setOk]                   = useState('')

    useEffect(() => {
        api.get(`/submissions/program/${programId}/pending`)
        .then(({ data }) => setSubmissions(data.submissions))
        .catch(console.error)
        .finally(() => setLoading(false))
    }, [programId])

    const revisar = async (estado) => {
        if (estado === 'RECHAZADO' && !feedback.trim()) {
        setError('Debés escribir un feedback para rechazar una entrega.')
        return
        }
        setEnviando(true)
        setError('')
        setOk('')
        try {
        await api.put(`/submissions/${selected.id}/review`, {
            estado, feedback, calificacion: calificacion || null
        })
        setSubmissions(prev => prev.filter(s => s.id !== selected.id))
        setSelected(null)
        setFeedback('')
        setCalificacion('')
        setOk(`Entrega ${estado === 'APROBADO' ? 'aprobada' : 'rechazada'} correctamente.`)
        } catch (err) {
        setError(err.message || 'Error al revisar la entrega.')
        } finally {
        setEnviando(false)
        }
    }

    if (loading) return <div className="page-loading"><div className="spinner" /></div>

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container">

            <Link to="/docente" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)', fontSize: '0.9rem'
            }}>
            <ArrowLeft size={16} /> Volver al panel
            </Link>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)' }}>
            <h1 style={{ fontSize: '1.8rem' }}>Entregas pendientes</h1>
            <span style={{
                background: submissions.length > 0 ? 'var(--color-warning)' : 'var(--color-success)',
                color: 'white', padding: '6px 16px', borderRadius: 'var(--radius-full)',
                fontWeight: 700, fontSize: '0.9rem'
            }}>
                {submissions.length} pendiente{submissions.length !== 1 ? 's' : ''}
            </span>
            </div>

            {ok && <div className="success-message" style={{ marginBottom: 'var(--spacing-lg)' }}>{ok}</div>}

            {submissions.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                <CheckCircle size={48} color="var(--color-success)" style={{ margin: '0 auto var(--spacing-md)' }} />
                <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>¡Todo al día!</h3>
                <p style={{ color: 'var(--color-text-muted)' }}>No hay entregas pendientes de revisión.</p>
            </div>
            ) : (
            <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: 'var(--spacing-xl)' }}>

                {/* Lista de entregas */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {submissions.map(sub => (
                    <div
                    key={sub.id}
                    className="card"
                    onClick={() => { setSelected(sub); setFeedback(''); setCalificacion(''); setError(''); setOk('') }}
                    style={{
                        padding: 'var(--spacing-lg)', cursor: 'pointer',
                        borderLeft: `4px solid ${selected?.id === sub.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                        background: selected?.id === sub.id ? 'rgba(139,26,59,0.03)' : 'white'
                    }}
                    >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                        <p style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>
                            {sub.alumno?.nombre} {sub.alumno?.apellido}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>
                            {sub.module?.titulo}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {sub.alumno?.email}
                        </p>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {new Date(sub.createdAt).toLocaleDateString('es-AR')}
                        </span>
                    </div>
                    </div>
                ))}
                </div>

                {/* Panel de revisión */}
                {selected && (
                <div className="card" style={{ padding: 'var(--spacing-xl)', alignSelf: 'flex-start', position: 'sticky', top: 80 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                    <h3 style={{ fontSize: '1.1rem' }}>
                        Revisando entrega de {selected.alumno?.nombre}
                    </h3>
                    {selected.alumno?.id && (
                        <Link to={`/chat/${selected.alumno.id}`} className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                        <MessageCircle size={14} /> Chatear
                        </Link>
                    )}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-lg)' }}>
                    Tarea: <strong>{selected.module?.titulo}</strong>
                    </p>

                    {/* Contenido de la entrega */}
                    {selected.contenido && (
                    <div style={{
                        background: 'var(--color-bg)', borderRadius: 'var(--radius-md)',
                        padding: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)',
                        fontSize: '0.9rem', lineHeight: 1.7, whiteSpace: 'pre-wrap',
                        maxHeight: 200, overflowY: 'auto'
                    }}>
                        {selected.contenido}
                    </div>
                    )}

                    {/* Archivo adjunto */}
                    {selected.archivoUrl && (
                    <a
                        href={`${API_ORIGIN}${selected.archivoUrl}`}
                        target="_blank" rel="noopener noreferrer"
                        className="btn btn-ghost"
                        style={{ marginBottom: 'var(--spacing-lg)', display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.85rem' }}
                    >
                        <Download size={16} /> Ver archivo adjunto
                    </a>
                    )}

                    {error && <div className="error-message" style={{ marginBottom: 'var(--spacing-md)' }}>{error}</div>}

                    {/* Calificación */}
                    <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                        Calificación (opcional)
                    </label>
                    <input
                        className="input"
                        type="number" min="0" max="10" step="0.5"
                        placeholder="Ej: 8.5"
                        value={calificacion}
                        onChange={e => setCalificacion(e.target.value)}
                    />
                    </div>

                    {/* Feedback */}
                    <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                        Feedback <span style={{ color: 'var(--color-error)', fontSize: '0.8rem' }}>(obligatorio si rechazás)</span>
                    </label>
                    <textarea
                        className="input"
                        rows={4}
                        placeholder="Escribí un comentario para el alumno..."
                        value={feedback}
                        onChange={e => setFeedback(e.target.value)}
                        style={{ resize: 'vertical' }}
                    />
                    </div>

                    {/* Botones */}
                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                    <button
                        className="btn btn-primary"
                        onClick={() => revisar('APROBADO')}
                        disabled={enviando}
                        style={{ flex: 1, justifyContent: 'center', background: 'var(--color-success)', boxShadow: 'none' }}
                    >
                        <CheckCircle size={18} /> Aprobar
                    </button>
                    <button
                        className="btn"
                        onClick={() => revisar('RECHAZADO')}
                        disabled={enviando}
                        style={{ flex: 1, justifyContent: 'center', background: 'var(--color-error)', color: 'white' }}
                    >
                        <XCircle size={18} /> Rechazar
                    </button>
                    </div>

                    <button
                    onClick={() => setSelected(null)}
                    style={{ width: '100%', marginTop: 'var(--spacing-md)', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}
                    >
                    Cancelar
                    </button>
                </div>
                )}
            </div>
            )}
        </div>
        </div>
    )
}

export default EntregasReview