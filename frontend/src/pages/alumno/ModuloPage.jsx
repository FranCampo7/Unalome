import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Upload, FileText, Video, Send } from 'lucide-react'
import api from '../../api/axios'

const ModuloPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()

    const [modulo, setModulo]       = useState(null)
    const [loading, setLoading]     = useState(true)
    const [error, setError]         = useState('')
    const [visto, setVisto]         = useState(false)
    const [marcandoVisto, setMarcandoVisto] = useState(false)

    // Estado para entrega de tarea
    const [entrega, setEntrega]     = useState(null)
    const [textoEntrega, setTextoEntrega] = useState('')
    const [archivo, setArchivo]     = useState(null)
    const [enviando, setEnviando]   = useState(false)
    const [mensajeOk, setMensajeOk] = useState('')
    const [errorEntrega, setErrorEntrega] = useState('')

    useEffect(() => {
        const cargar = async () => {
        try {
            const { data } = await api.get(`/modules/${id}`)
            setModulo(data.modulo)

            // Verificamos si ya lo marcó como visto
            if (data.modulo.moduleProgress?.[0]?.visto) {
            setVisto(true)
            }

            // Si tiene entrega previa la cargamos
            if (data.modulo.submissions?.[0]) {
            setEntrega(data.modulo.submissions[0])
            setTextoEntrega(data.modulo.submissions[0].contenido || '')
            }
        } catch (err) {
            setError('No pudimos cargar el módulo.')
        } finally {
            setLoading(false)
        }
        }
        cargar()
    }, [id])

    // Marcar VIDEO/INFORMACION como visto
    const marcarVisto = async () => {
        if (visto || marcandoVisto) return
        setMarcandoVisto(true)
        try {
        await api.post(`/modules/${id}/viewed`)
        setVisto(true)
        } catch (err) {
        console.error(err)
        } finally {
        setMarcandoVisto(false)
        }
    }

    // Entregar tarea
    const enviarEntrega = async (e) => {
        e.preventDefault()
        if (!textoEntrega.trim() && !archivo) {
        setErrorEntrega('Debés escribir una respuesta o adjuntar un archivo.')
        return
        }

        setEnviando(true)
        setErrorEntrega('')
        setMensajeOk('')

        try {
        const formData = new FormData()
        if (textoEntrega.trim()) formData.append('contenido', textoEntrega)
        if (archivo) formData.append('archivo', archivo)

        const { data } = await api.post(
            `/submissions/module/${id}`,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        )

        setEntrega(data.submission)
        setMensajeOk('¡Entrega enviada correctamente! El docente la revisará pronto.')
        setArchivo(null)
        } catch (err) {
        setErrorEntrega(err.message || 'Error al enviar la entrega.')
        } finally {
        setEnviando(false)
        }
    }

    if (loading) return <div className="page-loading"><div className="spinner" /></div>
    if (error) return (
        <div className="container" style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="error-message">{error}</div>
        </div>
    )

    const programaId = modulo?.program?.id

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container" style={{ maxWidth: 800 }}>

            {/* Volver */}
            <Link
            to={programaId ? `/alumno/programas/${programaId}` : '/alumno'}
            style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)',
                fontSize: '0.9rem'
            }}
            >
            <ArrowLeft size={16} /> Volver al programa
            </Link>

            {/* Header del módulo */}
            <div className="card" style={{ marginBottom: 'var(--spacing-xl)', padding: 'var(--spacing-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-sm)' }}>
                <span style={{
                fontSize: '0.8rem', fontWeight: 600, padding: '4px 12px',
                borderRadius: 'var(--radius-full)', background: 'var(--color-bg)',
                color: 'var(--color-text-muted)', border: '1px solid var(--color-border)'
                }}>
                {modulo.tipo === 'VIDEO' ? '🎬 Video' : modulo.tipo === 'INFORMACION' ? '📄 Material' : '📝 Tarea'}
                </span>
                {visto && modulo.tipo !== 'TAREA' && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-success)', fontSize: '0.85rem', fontWeight: 600 }}>
                    <CheckCircle size={16} /> Completado
                </span>
                )}
            </div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: modulo.descripcion ? 'var(--spacing-sm)' : 0 }}>
                {modulo.titulo}
            </h1>
            {modulo.descripcion && (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                {modulo.descripcion}
                </p>
            )}
            </div>

            {/* ── CONTENIDO según tipo ── */}

            {/* VIDEO */}
            {modulo.tipo === 'VIDEO' && (
            <div className="card" style={{ marginBottom: 'var(--spacing-xl)', padding: 'var(--spacing-xl)' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-lg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Video size={20} color="var(--color-info)" /> Video
                </h2>

                {/* Embed de YouTube */}
                {modulo.videoUrl && (
                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: 'var(--spacing-lg)' }}>
                    <iframe
                    src={modulo.videoUrl.replace('watch?v=', 'embed/')}
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                    allowFullScreen
                    title={modulo.titulo}
                    />
                </div>
                )}

                {modulo.contenido && (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.7 }}>
                    {modulo.contenido}
                </p>
                )}

                {/* Botón marcar como visto */}
                {!visto && (
                <button
                    className="btn btn-primary"
                    onClick={marcarVisto}
                    disabled={marcandoVisto}
                    style={{ marginTop: 'var(--spacing-lg)' }}
                >
                    {marcandoVisto ? 'Marcando...' : '✓ Marcar como visto'}
                </button>
                )}
            </div>
            )}

            {/* INFORMACION */}
            {modulo.tipo === 'INFORMACION' && (
            <div className="card" style={{ marginBottom: 'var(--spacing-xl)', padding: 'var(--spacing-xl)' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-lg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={20} color="var(--color-success)" /> Material
                </h2>

                <div style={{
                background: 'var(--color-bg)', borderRadius: 'var(--radius-md)',
                padding: 'var(--spacing-xl)', lineHeight: 1.8,
                fontSize: '0.95rem', whiteSpace: 'pre-wrap',
                marginBottom: 'var(--spacing-lg)'
                }}>
                {modulo.contenido}
                </div>

                {!visto && (
                <button
                    className="btn btn-primary"
                    onClick={marcarVisto}
                    disabled={marcandoVisto}
                >
                    {marcandoVisto ? 'Marcando...' : '✓ Marcar como leído'}
                </button>
                )}
            </div>
            )}

            {/* TAREA */}
            {modulo.tipo === 'TAREA' && (
            <div className="card" style={{ padding: 'var(--spacing-xl)' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-lg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                📝 Consigna
                </h2>

                {/* Consigna */}
                <div style={{
                background: 'var(--color-bg)', borderRadius: 'var(--radius-md)',
                padding: 'var(--spacing-xl)', lineHeight: 1.8,
                fontSize: '0.95rem', marginBottom: 'var(--spacing-xl)',
                borderLeft: '4px solid var(--color-secondary)'
                }}>
                {modulo.contenido}
                </div>

                {/* Si ya tiene entrega aprobada */}
                {entrega?.estado === 'APROBADO' && (
                <div style={{
                    background: '#D1FAE5', borderRadius: 'var(--radius-md)',
                    padding: 'var(--spacing-xl)', marginBottom: 'var(--spacing-lg)',
                    border: '1px solid #6EE7B7'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--spacing-sm)' }}>
                    <CheckCircle size={20} color="var(--color-success)" />
                    <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>
                        Tarea aprobada
                        {entrega.calificacion && ` — Nota: ${entrega.calificacion}`}
                    </span>
                    </div>
                    {entrega.feedback && (
                    <p style={{ color: '#065F46', fontSize: '0.9rem' }}>
                        <strong>Comentario del docente:</strong> {entrega.feedback}
                    </p>
                    )}
                </div>
                )}

                {/* Si fue rechazada */}
                {entrega?.estado === 'RECHAZADO' && (
                <div style={{
                    background: '#FEE2E2', borderRadius: 'var(--radius-md)',
                    padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)',
                    border: '1px solid #FCA5A5'
                }}>
                    <p style={{ fontWeight: 700, color: 'var(--color-error)', marginBottom: 4 }}>
                    Entrega rechazada — podés volver a intentarlo
                    </p>
                    {entrega.feedback && (
                    <p style={{ color: '#991B1B', fontSize: '0.9rem' }}>
                        <strong>Motivo:</strong> {entrega.feedback}
                    </p>
                    )}
                </div>
                )}

                {/* Si está pendiente de revisión */}
                {entrega?.estado === 'PENDIENTE' && (
                <div style={{
                    background: '#FEF3C7', borderRadius: 'var(--radius-md)',
                    padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)',
                    border: '1px solid #FCD34D'
                }}>
                    <p style={{ fontWeight: 600, color: '#92400E' }}>
                    ⏳ Tu entrega está siendo revisada por el docente.
                    </p>
                </div>
                )}

                {/* Formulario de entrega — solo si no está aprobada */}
                {entrega?.estado !== 'APROBADO' && (
                <form onSubmit={enviarEntrega}>
                    <h3 style={{ fontSize: '1rem', marginBottom: 'var(--spacing-md)' }}>
                    {entrega ? 'Actualizar entrega' : 'Tu entrega'}
                    </h3>

                    {mensajeOk && (
                    <div className="success-message" style={{ marginBottom: 'var(--spacing-md)' }}>
                        {mensajeOk}
                    </div>
                    )}
                    {errorEntrega && (
                    <div className="error-message" style={{ marginBottom: 'var(--spacing-md)' }}>
                        {errorEntrega}
                    </div>
                    )}

                    <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                        Respuesta escrita (opcional si adjuntás archivo)
                    </label>
                    <textarea
                        className="input"
                        value={textoEntrega}
                        onChange={e => setTextoEntrega(e.target.value)}
                        placeholder="Escribí tu respuesta acá..."
                        rows={6}
                        style={{ resize: 'vertical' }}
                    />
                    </div>

                    <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                        Adjuntar archivo (PDF, imagen, Word)
                    </label>
                    <div style={{
                        border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-md)',
                        padding: 'var(--spacing-xl)', textAlign: 'center',
                        cursor: 'pointer', transition: 'var(--transition)',
                        background: archivo ? 'rgba(22,163,74,0.05)' : 'transparent'
                    }}
                        onClick={() => document.getElementById('fileInput').click()}
                    >
                        <Upload size={24} color="var(--color-text-muted)" style={{ margin: '0 auto var(--spacing-sm)' }} />
                        {archivo ? (
                        <p style={{ color: 'var(--color-success)', fontWeight: 600, fontSize: '0.9rem' }}>
                            ✓ {archivo.name}
                        </p>
                        ) : (
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            Hacé click para seleccionar un archivo
                        </p>
                        )}
                        <input
                        id="fileInput" type="file"
                        style={{ display: 'none' }}
                        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.txt"
                        onChange={e => setArchivo(e.target.files[0])}
                        />
                    </div>
                    </div>

                    <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={enviando}
                    style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                    {enviando
                        ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Enviando...</>
                        : <><Send size={18} /> {entrega ? 'Actualizar entrega' : 'Enviar entrega'}</>
                    }
                    </button>
                </form>
                )}
            </div>
            )}

        </div>
        </div>
    )
}

export default ModuloPage