import { useEffect, useState } from 'react'
import { BookOpen, Plus, Pencil, Eye, EyeOff, Trash2, X, Save, ChevronDown, ChevronUp, Video, FileText , ArrowLeft} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

const cursoVacio  = { titulo: '', descripcion: '', precio: '', imagen: '', publicado: false }
const moduloVacio = { titulo: '', descripcion: '', tipo: 'VIDEO', videoUrl: '', contenido: '', publicado: true }

const CoursesManager = () => {
  const [cursos, setCursos]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [busy, setBusy]       = useState(false)

  // Modal curso
  const [modalCurso, setModalCurso]       = useState(false)
  const [editandoCurso, setEditandoCurso] = useState(null)
  const [formCurso, setFormCurso]         = useState(cursoVacio)
  const [formError, setFormError]         = useState('')

  // Módulos expandidos
  const [expandido, setExpandido]       = useState(null)
  const [modulosCurso, setModulosCurso] = useState({})

  // Modal módulo
  const [modalModulo, setModalModulo]     = useState(false)
  const [moduloCursoId, setModuloCursoId] = useState(null)
  const [editandoModulo, setEditandoModulo] = useState(null)
  const [formModulo, setFormModulo]       = useState(moduloVacio)
  const [moduloError, setModuloError]     = useState('')

  const cargar = () => {
    setLoading(true)
    api.get('/courses')
      .then(({ data }) => setCursos(data.cursos || []))
      .catch(err => setError(err.message || 'Error al cargar cursos.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [])

  // ── CURSOS ──

  const abrirCrearCurso = () => {
    setEditandoCurso(null)
    setFormCurso(cursoVacio)
    setFormError('')
    setModalCurso(true)
  }

  const abrirEditarCurso = (curso) => {
    setEditandoCurso(curso)
    setFormCurso({ titulo: curso.titulo, descripcion: curso.descripcion, precio: curso.precio, imagen: curso.imagen || '', publicado: curso.publicado })
    setFormError('')
    setModalCurso(true)
  }

  const guardarCurso = async (e) => {
    e.preventDefault()
    if (!formCurso.titulo.trim() || !formCurso.descripcion.trim() || !formCurso.precio) {
      setFormError('Título, descripción y precio son obligatorios.')
      return
    }
    setBusy(true); setFormError('')
    try {
      editandoCurso
        ? await api.put(`/courses/${editandoCurso.id}`, formCurso)
        : await api.post('/courses', formCurso)
      setModalCurso(false)
      cargar()
    } catch (err) {
      setFormError(err.message || 'Error al guardar.')
    } finally { setBusy(false) }
  }

  const togglePublicado = async (curso) => {
    try {
      await api.put(`/courses/${curso.id}`, { publicado: !curso.publicado })
      cargar()
    } catch (err) { alert(err.message || 'Error al cambiar estado.') }
  }

  // ── MÓDULOS ──

  const toggleExpandir = async (cursoId) => {
    if (expandido === cursoId) { setExpandido(null); return }
    setExpandido(cursoId)
    if (!modulosCurso[cursoId]) {
      try {
        const { data } = await api.get(`/courses/${cursoId}`)
        setModulosCurso(prev => ({ ...prev, [cursoId]: data.curso.courseModules || [] }))
      } catch { setModulosCurso(prev => ({ ...prev, [cursoId]: [] })) }
    }
  }

  const abrirCrearModulo = (cursoId) => {
    setModuloCursoId(cursoId); setEditandoModulo(null)
    setFormModulo(moduloVacio); setModuloError(''); setModalModulo(true)
  }

  const abrirEditarModulo = (cursoId, modulo) => {
    setModuloCursoId(cursoId); setEditandoModulo(modulo)
    setFormModulo({ titulo: modulo.titulo, descripcion: modulo.descripcion || '', tipo: modulo.tipo, videoUrl: modulo.videoUrl || '', contenido: modulo.contenido || '', publicado: modulo.publicado })
    setModuloError(''); setModalModulo(true)
  }

  const guardarModulo = async (e) => {
    e.preventDefault()
    if (!formModulo.titulo.trim()) { setModuloError('El título es obligatorio.'); return }
    if (formModulo.tipo === 'VIDEO' && !formModulo.videoUrl.trim()) { setModuloError('La URL del video es obligatoria.'); return }
    if (formModulo.tipo !== 'VIDEO' && !formModulo.contenido.trim()) { setModuloError('El contenido es obligatorio.'); return }
    setBusy(true); setModuloError('')
    try {
      editandoModulo
        ? await api.put(`/courses/${moduloCursoId}/modules/${editandoModulo.id}`, formModulo)
        : await api.post(`/courses/${moduloCursoId}/modules`, formModulo)
      const { data } = await api.get(`/courses/${moduloCursoId}`)
      setModulosCurso(prev => ({ ...prev, [moduloCursoId]: data.curso.courseModules || [] }))
      setModalModulo(false)
    } catch (err) {
      setModuloError(err.message || 'Error al guardar.')
    } finally { setBusy(false) }
  }

  const eliminarModulo = async (cursoId, moduloId) => {
    if (!window.confirm('¿Eliminar este módulo?')) return
    try {
      await api.delete(`/courses/${cursoId}/modules/${moduloId}`)
      setModulosCurso(prev => ({ ...prev, [cursoId]: prev[cursoId].filter(m => m.id !== moduloId) }))
    } catch (err) { alert(err.message || 'Error al eliminar.') }
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }

  return (
    <div style={{ padding: 'var(--spacing-2xl) 0' }}>
      <div className="container">
          {/* Volver al panel admin */}
          <Link to="/admin" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)',
            fontSize: '0.9rem', textDecoration: 'none'
          }}>
            <ArrowLeft size={16} /> Volver al panel
          </Link>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)', flexWrap: 'wrap', gap: 'var(--spacing-md)' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: 10 }}><BookOpen size={24} /> Cursos Online</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              {cursos.length} curso{cursos.length !== 1 ? 's' : ''} · {cursos.filter(c => c.publicado).length} publicado{cursos.filter(c => c.publicado).length !== 1 ? 's' : ''}
            </p>
          </div>
          <button className="btn btn-primary" onClick={abrirCrearCurso} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={18} /> Nuevo curso
          </button>
        </div>

        {error && <div style={{ padding: 'var(--spacing-md)', background: 'rgba(192,57,43,0.08)', borderRadius: 'var(--radius-sm)', color: 'var(--color-danger,#c0392b)', marginBottom: 'var(--spacing-lg)' }}>{error}</div>}

        {/* Lista */}
        {cursos.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
            <BookOpen size={44} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>Sin cursos todavía.</p>
            <button className="btn btn-primary" onClick={abrirCrearCurso} style={{ marginTop: 'var(--spacing-lg)', display: 'inline-flex', gap: 6 }}>
              <Plus size={18} /> Crear el primer curso
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {cursos.map(curso => (
              <div key={curso.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>

                {/* Fila curso */}
                <div style={{ padding: 'var(--spacing-lg)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', borderLeft: `4px solid ${curso.publicado ? 'var(--color-success)' : 'var(--color-border)'}` }}>
                  <div style={{ width: 52, height: 52, borderRadius: 'var(--radius-sm)', flexShrink: 0, background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {curso.imagen ? <img src={curso.imagen} alt={curso.titulo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <BookOpen size={20} color="rgba(255,255,255,0.7)" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{curso.titulo}</h3>
                      {!curso.publicado && <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'var(--color-border)', color: 'var(--color-text-muted)' }}>BORRADOR</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '1rem' }}>${Number(curso.precio).toLocaleString('es-AR')}</span>
                      <span>{curso._count?.courseModules ?? 0} módulos</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button title={curso.publicado ? 'Despublicar' : 'Publicar'} onClick={() => togglePublicado(curso)}
                      style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: curso.publicado ? 'rgba(22,163,74,0.1)' : 'white', color: curso.publicado ? 'var(--color-success)' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      {curso.publicado ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button title="Editar" onClick={() => abrirEditarCurso(curso)}
                      style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'rgba(37,99,235,0.08)', color: 'var(--color-info,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Pencil size={15} />
                    </button>
                    <button title="Ver módulos" onClick={() => toggleExpandir(curso.id)}
                      style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: expandido === curso.id ? 'var(--color-primary)' : 'white', color: expandido === curso.id ? 'white' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      {expandido === curso.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {/* Módulos */}
                {expandido === curso.id && (
                  <div style={{ borderTop: '1px solid var(--color-border)', background: 'var(--color-bg-light,#f8f8f8)', padding: 'var(--spacing-lg)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>Módulos del curso</h4>
                      <button className="btn btn-primary" onClick={() => abrirCrearModulo(curso.id)} style={{ padding: '6px 12px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Plus size={14} /> Agregar
                      </button>
                    </div>
                    {!modulosCurso[curso.id] ? (
                      <div style={{ textAlign: 'center', padding: 'var(--spacing-lg)' }}><div className="spinner" /></div>
                    ) : modulosCurso[curso.id].length === 0 ? (
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: 'var(--spacing-md)' }}>Sin módulos todavía.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {modulosCurso[curso.id].map((mod, idx) => (
                          <div key={mod.id} style={{ background: 'white', borderRadius: 'var(--radius-sm)', padding: '10px var(--spacing-md)', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid var(--color-border)' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', width: 18 }}>{idx + 1}</span>
                            <span style={{ color: mod.tipo === 'VIDEO' ? 'var(--color-info,#2563eb)' : 'var(--color-success)' }}>
                              {mod.tipo === 'VIDEO' ? <Video size={15} /> : <FileText size={15} />}
                            </span>
                            <span style={{ flex: 1, fontSize: '0.9rem' }}>{mod.titulo}</span>
                            {!mod.publicado && <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', background: 'var(--color-border)', padding: '2px 6px', borderRadius: 4 }}>borrador</span>}
                            <button onClick={() => abrirEditarModulo(curso.id, mod)} style={{ color: 'var(--color-info,#2563eb)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><Pencil size={14} /></button>
                            <button onClick={() => eliminarModulo(curso.id, mod.id)} style={{ color: 'var(--color-danger,#c0392b)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><Trash2 size={14} /></button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Modal curso */}
        {modalCurso && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--spacing-md)' }} onClick={() => setModalCurso(false)}>
            <div className="card" style={{ width: '100%', maxWidth: 500, padding: 'var(--spacing-xl)', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                <h2 style={{ fontSize: '1.2rem' }}>{editandoCurso ? 'Editar curso' : 'Nuevo curso'}</h2>
                <button onClick={() => setModalCurso(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <form onSubmit={guardarCurso} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Título *</label>
                  <input style={inputStyle} value={formCurso.titulo} onChange={e => setFormCurso({ ...formCurso, titulo: e.target.value })} placeholder="Ej: Matemática para Ingreso Universitario" required />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Descripción *</label>
                  <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={3} value={formCurso.descripcion} onChange={e => setFormCurso({ ...formCurso, descripcion: e.target.value })} placeholder="Descripción del curso..." required />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Precio (ARS) *</label>
                  <input style={inputStyle} type="number" min="0" step="100" value={formCurso.precio} onChange={e => setFormCurso({ ...formCurso, precio: e.target.value })} placeholder="Ej: 15000" required />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>URL de imagen (opcional)</label>
                  <input style={inputStyle} value={formCurso.imagen} onChange={e => setFormCurso({ ...formCurso, imagen: e.target.value })} placeholder="https://..." />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formCurso.publicado} onChange={e => setFormCurso({ ...formCurso, publicado: e.target.checked })} />
                  Publicar curso (visible en el catálogo)
                </label>
                {formError && <p style={{ color: 'var(--color-danger,#c0392b)', fontSize: '0.85rem' }}>{formError}</p>}
                <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                  <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setModalCurso(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={busy}>
                    {busy ? 'Guardando...' : <><Save size={16} /> Guardar</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal módulo */}
        {modalModulo && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--spacing-md)' }} onClick={() => setModalModulo(false)}>
            <div className="card" style={{ width: '100%', maxWidth: 480, padding: 'var(--spacing-xl)', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                <h2 style={{ fontSize: '1.2rem' }}>{editandoModulo ? 'Editar módulo' : 'Nuevo módulo'}</h2>
                <button onClick={() => setModalModulo(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <form onSubmit={guardarModulo} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Título *</label>
                  <input style={inputStyle} value={formModulo.titulo} onChange={e => setFormModulo({ ...formModulo, titulo: e.target.value })} placeholder="Título del módulo" required />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Tipo *</label>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    {['VIDEO', 'INFORMACION'].map(tipo => (
                      <button key={tipo} type="button" onClick={() => setFormModulo({ ...formModulo, tipo })}
                        style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', border: `2px solid ${formModulo.tipo === tipo ? 'var(--color-primary)' : 'var(--color-border)'}`, background: formModulo.tipo === tipo ? 'rgba(139,26,59,0.08)' : 'white', color: formModulo.tipo === tipo ? 'var(--color-primary)' : 'var(--color-text-muted)', fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        {tipo === 'VIDEO' ? <Video size={16} /> : <FileText size={16} />}
                        {tipo === 'VIDEO' ? 'Video' : 'Material'}
                      </button>
                    ))}
                  </div>
                </div>
                {formModulo.tipo === 'VIDEO' && (
                  <div>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>URL de YouTube *</label>
                    <input style={inputStyle} value={formModulo.videoUrl} onChange={e => setFormModulo({ ...formModulo, videoUrl: e.target.value })} placeholder="https://www.youtube.com/embed/..." />
                  </div>
                )}
                {formModulo.tipo !== 'VIDEO' && (
                  <div>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Contenido *</label>
                    <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={5} value={formModulo.contenido} onChange={e => setFormModulo({ ...formModulo, contenido: e.target.value })} placeholder="Contenido del material..." />
                  </div>
                )}
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Descripción (opcional)</label>
                  <input style={inputStyle} value={formModulo.descripcion} onChange={e => setFormModulo({ ...formModulo, descripcion: e.target.value })} placeholder="Breve descripción..." />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formModulo.publicado} onChange={e => setFormModulo({ ...formModulo, publicado: e.target.checked })} />
                  Módulo publicado
                </label>
                {moduloError && <p style={{ color: 'var(--color-danger,#c0392b)', fontSize: '0.85rem' }}>{moduloError}</p>}
                <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                  <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setModalModulo(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={busy}>
                    {busy ? 'Guardando...' : <><Save size={16} /> Guardar</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CoursesManager
