import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Plus, Edit2, Trash2, Eye, EyeOff, Video, FileText, ClipboardList, Save, X, GripVertical } from 'lucide-react'
import api from '../../api/axios'

const TIPOS = [
    { value: 'VIDEO',       label: 'Video',    icon: <Video size={16} />,       color: 'var(--color-info)' },
    { value: 'INFORMACION', label: 'Material', icon: <FileText size={16} />,    color: 'var(--color-success)' },
    { value: 'TAREA',       label: 'Tarea',    icon: <ClipboardList size={16} />, color: 'var(--color-secondary)' },
    ]

    const moduloVacio = { titulo: '', descripcion: '', tipo: 'INFORMACION', videoUrl: '', contenido: '', publicado: false }

    const ProgramaManager = ({ readOnly = false }) => {
    const { id: programId } = useParams()
    // readOnly = true cuando entra el admin — el link de volver cambia según rol
    const backTo = readOnly ? '/admin/programas' : '/docente'

    const [programa, setPrograma]   = useState(null)
    const [modulos, setModulos]     = useState([])
    const [loading, setLoading]     = useState(true)
    const [error, setError]         = useState('')

    // Estado del formulario
    const [showForm, setShowForm]   = useState(false)
    const [editando, setEditando]   = useState(null) // null = nuevo, objeto = editando
    const [form, setForm]           = useState(moduloVacio)
    const [guardando, setGuardando] = useState(false)
    const [formError, setFormError] = useState('')

    useEffect(() => {
        cargarDatos()
    }, [programId])

    const cargarDatos = async () => {
        try {
        const { data } = await api.get(`/programs/${programId}`)
        setPrograma(data.programa)
        // El docente ve todos los módulos (publicados y no publicados)
        // Los ordenamos por el campo orden
        setModulos(data.programa.modules?.sort((a, b) => a.orden - b.orden) || [])
        } catch (err) {
        setError('No pudimos cargar el programa.')
        } finally {
        setLoading(false)
        }
    }

    const abrirNuevo = () => {
        setEditando(null)
        setForm(moduloVacio)
        setFormError('')
        setShowForm(true)
    }

    const abrirEditar = (modulo) => {
        setEditando(modulo)
        setForm({
        titulo:      modulo.titulo,
        descripcion: modulo.descripcion || '',
        tipo:        modulo.tipo,
        videoUrl:    modulo.videoUrl || '',
        contenido:   modulo.contenido || '',
        publicado:   modulo.publicado,
        })
        setFormError('')
        setShowForm(true)
    }

    const cerrarForm = () => {
        setShowForm(false)
        setEditando(null)
        setForm(moduloVacio)
        setFormError('')
    }

    const validarForm = () => {
        if (!form.titulo.trim()) return 'El título es requerido.'
        if (form.tipo === 'VIDEO' && !form.videoUrl.trim()) return 'La URL del video es requerida.'
        if (form.tipo !== 'VIDEO' && !form.contenido.trim()) return 'El contenido es requerido.'
        return null
    }

    const guardar = async () => {
        const errorValidacion = validarForm()
        if (errorValidacion) { setFormError(errorValidacion); return }

        setGuardando(true)
        setFormError('')

        try {
        if (editando) {
            // Editar módulo existente
            await api.put(`/modules/${editando.id}`, form)
        } else {
            // Crear módulo nuevo
            await api.post(`/programs/${programId}/modules`, form)
        }
        // cerrarForm primero para evitar race condition con el state del form,
        // luego recargamos la lista fresca desde el server
        cerrarForm()
        await cargarDatos()
        } catch (err) {
        setFormError(err.message || 'Error al guardar el módulo.')
        } finally {
        setGuardando(false)
        }
    }

    const togglePublicado = async (modulo) => {
        try {
        await api.put(`/modules/${modulo.id}`, { publicado: !modulo.publicado })
        setModulos(prev => prev.map(m =>
            m.id === modulo.id ? { ...m, publicado: !m.publicado } : m
        ))
        } catch (err) {
        alert('Error al cambiar el estado del módulo.')
        }
    }

    const eliminar = async (modulo) => {
        if (!confirm(`¿Eliminár "${modulo.titulo}"?`)) return
        try {
        await api.delete(`/modules/${modulo.id}`)
        setModulos(prev => prev.filter(m => m.id !== modulo.id))
        } catch (err) {
        alert(err.message || 'Error al eliminar el módulo.')
        }
    }

    if (loading) return <div className="page-loading"><div className="spinner" /></div>
    if (error)   return (
        <div className="container" style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="error-message">{error}</div>
        </div>
    )

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div className="container">

            {/* Volver */}
            <Link to={backTo} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)', fontSize: '0.9rem'
            }}>
            <ArrowLeft size={16} /> Volver al panel
            </Link>

            {/* Header */}
            <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'flex-start', marginBottom: 'var(--spacing-2xl)',
            flexWrap: 'wrap', gap: 'var(--spacing-md)'
            }}>
            <div>
                <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>{programa?.nombre}</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                {modulos.length} módulo{modulos.length !== 1 ? 's' : ''} en total ·{' '}
                {modulos.filter(m => m.publicado).length} publicado{modulos.filter(m => m.publicado).length !== 1 ? 's' : ''}
                </p>
            </div>
            {!readOnly && (
            <button className="btn btn-primary" onClick={abrirNuevo}>
                <Plus size={18} /> Agregar módulo
            </button>
            )}
            </div>

            {/* Formulario crear/editar — solo visible para docente */}
            {!readOnly && showForm && (
            <div style={{
                background: 'white', border: '2px solid var(--color-primary)',
                borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-xl)',
                marginBottom: 'var(--spacing-xl)',
                boxShadow: 'var(--shadow-lg)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                <h2 style={{ fontSize: '1.1rem' }}>
                    {editando ? 'Editar módulo' : 'Nuevo módulo'}
                </h2>
                <button onClick={cerrarForm} style={{ color: 'var(--color-text-muted)' }}>
                    <X size={20} />
                </button>
                </div>

                {formError && (
                <div className="error-message" style={{ marginBottom: 'var(--spacing-md)' }}>
                    {formError}
                </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
                {/* Título */}
                <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    Título *
                    </label>
                    <input
                    className="input"
                    value={form.titulo}
                    onChange={e => setForm({ ...form, titulo: e.target.value })}
                    placeholder="Ej: Introducción a Álgebra"
                    />
                </div>

                {/* Tipo */}
                <div>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    Tipo *
                    </label>
                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                    {TIPOS.map(tipo => (
                        <button
                        key={tipo.value}
                        type="button"
                        onClick={() => setForm({ ...form, tipo: tipo.value })}
                        style={{
                            flex: 1, padding: '10px 8px',
                            borderRadius: 'var(--radius-md)',
                            border: `2px solid ${form.tipo === tipo.value ? tipo.color : 'var(--color-border)'}`,
                            background: form.tipo === tipo.value ? `${tipo.color}15` : 'white',
                            color: form.tipo === tipo.value ? tipo.color : 'var(--color-text-muted)',
                            fontWeight: 600, fontSize: '0.8rem',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                            cursor: 'pointer', transition: 'var(--transition)'
                        }}
                        >
                        {tipo.icon} {tipo.label}
                        </button>
                    ))}
                    </div>
                </div>

                {/* Publicado */}
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <label style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    cursor: 'pointer', userSelect: 'none'
                    }}>
                    <div
                        onClick={() => setForm({ ...form, publicado: !form.publicado })}
                        style={{
                        width: 44, height: 24, borderRadius: 'var(--radius-full)',
                        background: form.publicado ? 'var(--color-success)' : 'var(--color-border)',
                        position: 'relative', cursor: 'pointer', transition: 'var(--transition)'
                        }}
                    >
                        <div style={{
                        width: 18, height: 18, borderRadius: '50%', background: 'white',
                        position: 'absolute', top: 3,
                        left: form.publicado ? 23 : 3,
                        transition: 'var(--transition)',
                        boxShadow: 'var(--shadow-sm)'
                        }} />
                    </div>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        {form.publicado ? 'Publicado' : 'Borrador'}
                    </span>
                    </label>
                </div>
                </div>

                {/* Descripción */}
                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    Descripción (opcional)
                </label>
                <input
                    className="input"
                    value={form.descripcion}
                    onChange={e => setForm({ ...form, descripcion: e.target.value })}
                    placeholder="Breve descripción del módulo"
                />
                </div>

                {/* URL del video — solo si es tipo VIDEO */}
                {form.tipo === 'VIDEO' && (
                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    URL del video de YouTube *
                    </label>
                    <input
                    className="input"
                    value={form.videoUrl}
                    onChange={e => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    />
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                    Pegá la URL completa de YouTube. El video se embebe automáticamente.
                    </p>
                </div>
                )}

                {/* Contenido — para INFORMACION y TAREA */}
                {form.tipo !== 'VIDEO' && (
                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    {form.tipo === 'TAREA' ? 'Consigna de la tarea *' : 'Contenido del material *'}
                    </label>
                    <textarea
                    className="input"
                    rows={6}
                    value={form.contenido}
                    onChange={e => setForm({ ...form, contenido: e.target.value })}
                    placeholder={form.tipo === 'TAREA'
                        ? 'Describí qué tiene que hacer el alumno...'
                        : 'Escribí el contenido del material...'
                    }
                    style={{ resize: 'vertical' }}
                    />
                </div>
                )}

                {/* También podés agregar contenido adicional a un video */}
                {form.tipo === 'VIDEO' && (
                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    Descripción del video (opcional)
                    </label>
                    <textarea
                    className="input"
                    rows={3}
                    value={form.contenido}
                    onChange={e => setForm({ ...form, contenido: e.target.value })}
                    placeholder="Podés agregar notas o recursos adicionales para este video..."
                    style={{ resize: 'vertical' }}
                    />
                </div>
                )}

                {/* Botones */}
                <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost" onClick={cerrarForm}>
                    Cancelar
                </button>
                <button
                    className="btn btn-primary"
                    onClick={guardar}
                    disabled={guardando}
                >
                    {guardando
                    ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Guardando...</>
                    : <><Save size={16} /> {editando ? 'Guardar cambios' : 'Crear módulo'}</>
                    }
                </button>
                </div>
            </div>
            )}

            {/* Lista de módulos */}
            {modulos.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
                <Plus size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>Sin módulos todavía</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)' }}>
                Creá el primer módulo del programa.
                </p>
                <button className="btn btn-primary" onClick={abrirNuevo}>
                <Plus size={18} /> Agregar módulo
                </button>
            </div>
            ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {modulos.map((modulo, index) => {
                const tipo = TIPOS.find(t => t.value === modulo.tipo)
                return (
                    <div key={modulo.id} className="card" style={{
                    padding: 'var(--spacing-lg)',
                    display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                    borderLeft: `4px solid ${modulo.publicado ? tipo?.color : 'var(--color-border)'}`,
                    opacity: modulo.publicado ? 1 : 0.7
                    }}>
                    {/* Número */}
                    <div style={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        background: modulo.publicado ? tipo?.color : 'var(--color-border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 700, fontSize: '0.85rem'
                    }}>
                        {index + 1}
                    </div>

                    {/* Ícono tipo */}
                    <div style={{ color: tipo?.color, flexShrink: 0 }}>
                        {tipo?.icon && <span style={{ fontSize: '1.1rem' }}>{tipo.icon}</span>}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginBottom: 2 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{modulo.titulo}</p>
                        {!modulo.publicado && (
                            <span style={{
                            fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px',
                            borderRadius: 'var(--radius-full)', background: '#F3F4F6',
                            color: 'var(--color-text-muted)'
                            }}>BORRADOR</span>
                        )}
                        </div>
                        {modulo.descripcion && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {modulo.descripcion}
                        </p>
                        )}
                        <span style={{
                        fontSize: '0.75rem', fontWeight: 600,
                        color: tipo?.color
                        }}>{tipo?.label}</span>
                    </div>

                    {/* Acciones — solo visibles para docente, no en vista admin */}
                    {!readOnly && <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexShrink: 0 }}>
                        {/* Toggle publicado */}
                        <button
                        onClick={() => togglePublicado(modulo)}
                        title={modulo.publicado ? 'Despublicar' : 'Publicar'}
                        style={{
                            width: 36, height: 36, borderRadius: 'var(--radius-md)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: modulo.publicado ? 'rgba(22,163,74,0.1)' : 'var(--color-bg)',
                            color: modulo.publicado ? 'var(--color-success)' : 'var(--color-text-muted)',
                            border: '1px solid var(--color-border)'
                        }}
                        >
                        {modulo.publicado ? <Eye size={16} /> : <EyeOff size={16} />}
                        </button>

                        {/* Editar */}
                        <button
                        onClick={() => abrirEditar(modulo)}
                        title="Editar"
                        style={{
                            width: 36, height: 36, borderRadius: 'var(--radius-md)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: 'rgba(37,99,235,0.08)', color: 'var(--color-info)',
                            border: '1px solid var(--color-border)'
                        }}
                        >
                        <Edit2 size={16} />
                        </button>

                        {/* Eliminar */}
                        <button
                        onClick={() => eliminar(modulo)}
                        title="Eliminar"
                        style={{
                            width: 36, height: 36, borderRadius: 'var(--radius-md)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: 'rgba(220,38,38,0.08)', color: 'var(--color-error)',
                            border: '1px solid var(--color-border)'
                        }}
                        >
                        <Trash2 size={16} />
                        </button>
                    </div>}
                    </div>
                )
                })}
            </div>
            )}
        </div>
        </div>
    )
}

export default ProgramaManager