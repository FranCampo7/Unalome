import { useEffect, useState } from 'react'
import { BookOpen, Plus, Pencil, Trash2, X, Save, Users, ClipboardList , ArrowLeft} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

const programaVacio = { nombre: '', descripcion: '', imagen: '', docenteId: '' }

const ProgramasManager = () => {
  const [programas, setProgramas] = useState([])
  const [docentes, setDocentes]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [busy, setBusy]           = useState(false)

  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando]         = useState(null)
  const [form, setForm]                 = useState(programaVacio)
  const [formError, setFormError]       = useState('')

  const cargar = async () => {
    setLoading(true)
    try {
      const [programasRes, usuariosRes] = await Promise.all([
        api.get('/programs'),
        api.get('/users'),
      ])
      setProgramas(programasRes.data.programas || [])
      setDocentes((usuariosRes.data.usuarios || []).filter(u => u.rol === 'DOCENTE'))
    } catch (err) {
      setError(err.message || 'Error al cargar datos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, [])

  const abrirCrear = () => {
    setEditando(null)
    setForm(programaVacio)
    setFormError('')
    setModalAbierto(true)
  }

  const abrirEditar = (prog) => {
    setEditando(prog)
    setForm({
      nombre:      prog.nombre,
      descripcion: prog.descripcion || '',
      imagen:      prog.imagen || '',
      docenteId:   prog.docente?.id?.toString() || '',
    })
    setFormError('')
    setModalAbierto(true)
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim()) { setFormError('El nombre es obligatorio.'); return }
    if (!form.docenteId)     { setFormError('Seleccioná un docente.'); return }

    setBusy(true); setFormError('')
    try {
      const payload = {
        nombre:      form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        imagen:      form.imagen.trim() || undefined,
        docenteId:   parseInt(form.docenteId),
      }
      editando
        ? await api.put(`/programs/${editando.id}`, payload)
        : await api.post('/programs', payload)
      setModalAbierto(false)
      cargar()
    } catch (err) {
      setFormError(err.message || 'Error al guardar.')
    } finally { setBusy(false) }
  }

  const eliminar = async (prog) => {
    const tieneAlumnos = (prog._count?.enrollments || 0) > 0
    const msg = tieneAlumnos
      ? `"${prog.nombre}" tiene alumnos inscriptos. Se desactivara pero no se eliminara para conservar el historial. ¿Continuar?`
      : `¿Eliminar el programa "${prog.nombre}"? Esta accion no se puede deshacer.`
    if (!window.confirm(msg)) return
    try {
      await api.delete(`/programs/${prog.id}`)
      cargar()
    } catch (err) {
      alert(err.message || 'Error al eliminar el programa.')
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)', marginTop: 4,
    fontSize: '0.9rem',
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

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

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-2xl)' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>Programas</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              {programas.length} programa{programas.length !== 1 ? 's' : ''} activo{programas.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button className="btn btn-primary" onClick={abrirCrear}>
            <Plus size={18} /> Nuevo programa
          </button>
        </div>

        {error && (
          <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)', borderLeft: '4px solid var(--color-error)' }}>
            <p style={{ color: 'var(--color-error)' }}>{error}</p>
          </div>
        )}

        {programas.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-3xl)' }}>
            <BookOpen size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
            <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>Sin programas todavía</h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)' }}>
              Crea el primer programa y asignale un docente.
            </p>
            <button className="btn btn-primary" onClick={abrirCrear}>
              <Plus size={18} /> Nuevo programa
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {programas.map(prog => (
              <div key={prog.id} className="card" style={{
                padding: 'var(--spacing-lg)',
                display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                borderLeft: '4px solid var(--color-primary)'
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 'var(--radius-md)', flexShrink: 0,
                  background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <BookOpen size={20} color="white" />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 2 }}>{prog.nombre}</p>
                  {prog.descripcion && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {prog.descripcion}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Users size={13} /> {prog._count?.enrollments || 0} alumnos
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ClipboardList size={13} /> {prog._count?.modules || 0} modulos
                    </span>
                    {prog.docente && (
                      <span style={{ fontSize: '0.78rem', color: 'var(--color-info)' }}>
                        Docente: {prog.docente.nombre} {prog.docente.apellido}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexShrink: 0 }}>
                  <Link
                    to={`/admin/programas/${prog.id}`}
                    title="Ver módulos"
                    style={{
                      width: 36, height: 36, borderRadius: 'var(--radius-md)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(109,40,217,0.08)', color: 'var(--color-primary)',
                      border: '1px solid var(--color-border)', textDecoration: 'none'
                    }}
                  >
                    <BookOpen size={16} />
                  </Link>
                  <button
                    onClick={() => abrirEditar(prog)}
                    title="Editar"
                    style={{
                      width: 36, height: 36, borderRadius: 'var(--radius-md)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(37,99,235,0.08)', color: 'var(--color-info)',
                      border: '1px solid var(--color-border)', cursor: 'pointer'
                    }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => eliminar(prog)}
                    title="Eliminar"
                    style={{
                      width: 36, height: 36, borderRadius: 'var(--radius-md)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(220,38,38,0.08)', color: 'var(--color-error)',
                      border: '1px solid var(--color-border)', cursor: 'pointer'
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {modalAbierto && (
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--spacing-md)' }}
            onClick={() => setModalAbierto(false)}
          >
            <div
              className="card"
              style={{ width: '100%', maxWidth: 480, padding: 'var(--spacing-xl)', maxHeight: '90vh', overflowY: 'auto' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                <h2 style={{ fontSize: '1.2rem' }}>{editando ? 'Editar programa' : 'Nuevo programa'}</h2>
                <button onClick={() => setModalAbierto(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={guardar} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Nombre *</label>
                  <input
                    style={inputStyle}
                    value={form.nombre}
                    onChange={e => setForm({ ...form, nombre: e.target.value })}
                    placeholder="Ej: Ingles Nivel Basico"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Descripcion</label>
                  <textarea
                    style={{ ...inputStyle, resize: 'vertical' }}
                    rows={3}
                    value={form.descripcion}
                    onChange={e => setForm({ ...form, descripcion: e.target.value })}
                    placeholder="Descripcion del programa..."
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Docente responsable *</label>
                  <select
                    style={inputStyle}
                    value={form.docenteId}
                    onChange={e => setForm({ ...form, docenteId: e.target.value })}
                  >
                    <option value="">Selecciona un docente...</option>
                    {docentes.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.nombre} {d.apellido} - {d.email}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>URL de imagen (opcional)</label>
                  <input
                    style={inputStyle}
                    value={form.imagen}
                    onChange={e => setForm({ ...form, imagen: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                {formError && (
                  <p style={{ color: 'var(--color-error)', fontSize: '0.85rem' }}>{formError}</p>
                )}

                <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                  <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setModalAbierto(false)}>
                    Cancelar
                  </button>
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

export default ProgramasManager
