import { useEffect, useState } from 'react'
import { Users, Search, Plus, Pencil, UserX, UserCheck, X, GraduationCap , ArrowLeft} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

const ROLES = ['ADMIN', 'DOCENTE', 'ALUMNO']

const emptyForm = {
    id: null,
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    rol: 'ALUMNO',
    activo: true,
}

const UsersManager = () => {
    const [usuarios, setUsuarios]   = useState([])
    const [programas, setProgramas] = useState([])
    const [loading, setLoading]     = useState(true)
    const [error, setError]         = useState(null)
    const [busy, setBusy]           = useState(false)

    // Filtros
    const [search, setSearch] = useState('')
    const [rolFiltro, setRolFiltro] = useState('')
    const [activoFiltro, setActivoFiltro] = useState('')

    // Modal crear/editar
    const [modalAbierto, setModalAbierto] = useState(false)
    const [form, setForm] = useState(emptyForm)
    const [formError, setFormError] = useState(null)

    // Modal enroll
    const [enrollAbierto, setEnrollAbierto] = useState(false)
    const [enrollAlumno, setEnrollAlumno] = useState(null)
    const [enrollProgramId, setEnrollProgramId] = useState('')
    const [enrollError, setEnrollError] = useState(null)

    const cargarUsuarios = () => {
        setLoading(true)
        const params = {}
        if (rolFiltro) params.rol = rolFiltro
        if (activoFiltro) params.activo = activoFiltro
        if (search) params.search = search

        api.get('/users', { params })
            .then(({ data }) => setUsuarios(data.usuarios || []))
            .catch((err) => setError(err.message || 'No se pudieron cargar los usuarios.'))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        api.get('/programs')
            .then(({ data }) => setProgramas(data.programas || []))
            .catch(console.error)
    }, [])

    useEffect(() => {
        const timeout = setTimeout(cargarUsuarios, 300) // debounce de búsqueda
        return () => clearTimeout(timeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, rolFiltro, activoFiltro])

    const abrirCrear = () => {
        setForm(emptyForm)
        setFormError(null)
        setModalAbierto(true)
    }

    const abrirEditar = (usuario) => {
        setForm({
            id: usuario.id,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            email: usuario.email,
            password: '',
            rol: usuario.rol,
            activo: usuario.activo,
        })
        setFormError(null)
        setModalAbierto(true)
    }

    const cerrarModal = () => {
        setModalAbierto(false)
        setForm(emptyForm)
        setFormError(null)
    }

    const guardarUsuario = async (e) => {
        e.preventDefault()
        setFormError(null)
        setBusy(true)
        try {
            if (form.id) {
                const payload = {
                    nombre: form.nombre,
                    apellido: form.apellido,
                    email: form.email,
                    rol: form.rol,
                    activo: form.activo,
                }
                await api.put(`/users/${form.id}`, payload)
            } else {
                await api.post('/users', {
                    nombre: form.nombre,
                    apellido: form.apellido,
                    email: form.email,
                    password: form.password,
                    rol: form.rol,
                })
            }
            cerrarModal()
            cargarUsuarios()
        } catch (err) {
            setFormError(err.error || err.message || 'No se pudo guardar el usuario.')
        } finally {
            setBusy(false)
        }
    }

    const toggleActivo = async (usuario) => {
        const confirmacion = usuario.activo
            ? `¿Desactivar a ${usuario.nombre} ${usuario.apellido}?`
            : `¿Reactivar a ${usuario.nombre} ${usuario.apellido}?`
        if (!window.confirm(confirmacion)) return

        setBusy(true)
        try {
            if (usuario.activo) {
                await api.delete(`/users/${usuario.id}`)
            } else {
                await api.put(`/users/${usuario.id}`, { activo: true })
            }
            cargarUsuarios()
        } catch (err) {
            alert(err.error || err.message || 'No se pudo actualizar el usuario.')
        } finally {
            setBusy(false)
        }
    }

    const abrirEnroll = (alumno) => {
        setEnrollAlumno(alumno)
        setEnrollProgramId('')
        setEnrollError(null)
        setEnrollAbierto(true)
    }

    const cerrarEnroll = () => {
        setEnrollAbierto(false)
        setEnrollAlumno(null)
        setEnrollError(null)
    }

    const confirmarEnroll = async (e) => {
        e.preventDefault()
        if (!enrollProgramId) {
            setEnrollError('Elegí un programa.')
            return
        }
        setBusy(true)
        setEnrollError(null)
        try {
            await api.post(`/users/${enrollAlumno.id}/enroll`, { programId: enrollProgramId })
            cerrarEnroll()
        } catch (err) {
            setEnrollError(err.error || err.message || 'No se pudo inscribir al alumno.')
        } finally {
            setBusy(false)
        }
    }

    const rolBadgeColor = (rol) => ({
        ADMIN: 'var(--color-primary)',
        DOCENTE: 'var(--color-info)',
        ALUMNO: 'var(--color-success)',
    }[rol] || 'var(--color-text-muted)')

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
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
                    <div>
                        <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Users size={26} /> Usuarios
                        </h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
                            {usuarios.length} usuario{usuarios.length !== 1 ? 's' : ''} encontrado{usuarios.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <button className="btn btn-primary" onClick={abrirCrear} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Plus size={18} /> Nuevo usuario
                    </button>
                </div>

                {/* Filtros */}
                <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)', display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-md)' }}>
                    <div style={{ flex: '1 1 220px', position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Buscar por nombre o email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                        />
                    </div>
                    <select value={rolFiltro} onChange={(e) => setRolFiltro(e.target.value)}
                        style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                        <option value="">Todos los roles</option>
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <select value={activoFiltro} onChange={(e) => setActivoFiltro(e.target.value)}
                        style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                        <option value="">Todos los estados</option>
                        <option value="true">Activos</option>
                        <option value="false">Inactivos</option>
                    </select>
                </div>

                {error && (
                    <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)', borderLeft: '4px solid var(--color-danger, #c0392b)' }}>
                        <p style={{ color: 'var(--color-danger, #c0392b)' }}>{error}</p>
                    </div>
                )}

                {/* Tabla */}
                {loading ? (
                    <div className="page-loading"><div className="spinner" /></div>
                ) : usuarios.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                        <Users size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                        <p style={{ color: 'var(--color-text-muted)' }}>No se encontraron usuarios con esos filtros.</p>
                    </div>
                ) : (
                    <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                                    <th style={{ padding: '14px 16px' }}>Nombre</th>
                                    <th style={{ padding: '14px 16px' }}>Email</th>
                                    <th style={{ padding: '14px 16px' }}>Rol</th>
                                    <th style={{ padding: '14px 16px' }}>Estado</th>
                                    <th style={{ padding: '14px 16px', textAlign: 'right' }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map(u => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '14px 16px', fontWeight: 600 }}>{u.nombre} {u.apellido}</td>
                                        <td style={{ padding: '14px 16px', color: 'var(--color-text-muted)' }}>{u.email}</td>
                                        <td style={{ padding: '14px 16px' }}>
                                            <span style={{
                                                fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px',
                                                borderRadius: 999, background: `${rolBadgeColor(u.rol)}18`, color: rolBadgeColor(u.rol)
                                            }}>{u.rol}</span>
                                        </td>
                                        <td style={{ padding: '14px 16px' }}>
                                            <span style={{
                                                fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: 999,
                                                background: u.activo ? 'var(--color-success)18' : 'var(--color-text-muted)18',
                                                color: u.activo ? 'var(--color-success)' : 'var(--color-text-muted)'
                                            }}>{u.activo ? 'Activo' : 'Inactivo'}</span>
                                        </td>
                                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                                {u.rol === 'ALUMNO' && (
                                                    <button
                                                        title="Inscribir en programa"
                                                        className="btn btn-outline"
                                                        style={{ padding: '6px 10px' }}
                                                        onClick={() => abrirEnroll(u)}
                                                    >
                                                        <GraduationCap size={16} />
                                                    </button>
                                                )}
                                                <button
                                                    title="Editar"
                                                    className="btn btn-outline"
                                                    style={{ padding: '6px 10px' }}
                                                    onClick={() => abrirEditar(u)}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    title={u.activo ? 'Desactivar' : 'Reactivar'}
                                                    className="btn btn-outline"
                                                    style={{ padding: '6px 10px', color: u.activo ? 'var(--color-danger, #c0392b)' : 'var(--color-success)' }}
                                                    onClick={() => toggleActivo(u)}
                                                    disabled={busy}
                                                >
                                                    {u.activo ? <UserX size={16} /> : <UserCheck size={16} />}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Modal crear/editar usuario */}
                {modalAbierto && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--spacing-md)'
                    }} onClick={cerrarModal}>
                        <div className="card" style={{ width: '100%', maxWidth: 440, padding: 'var(--spacing-xl)' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                                <h2 style={{ fontSize: '1.2rem' }}>{form.id ? 'Editar usuario' : 'Nuevo usuario'}</h2>
                                <button onClick={cerrarModal} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={guardarUsuario} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                                <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Nombre</label>
                                        <input required type="text" value={form.nombre}
                                            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Apellido</label>
                                        <input required type="text" value={form.apellido}
                                            onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }} />
                                    </div>
                                </div>

                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email</label>
                                    <input required type="email" value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }} />
                                </div>

                                {!form.id && (
                                    <div>
                                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Contraseña</label>
                                        <input required type="password" minLength={8} value={form.password}
                                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                                            placeholder="Mínimo 8 caracteres, 1 mayúscula, 1 número"
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }} />
                                    </div>
                                )}

                                <div>
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Rol</label>
                                    <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}
                                        style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginTop: 4 }}>
                                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                                    </select>
                                </div>

                                {form.id && (
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                                        <input type="checkbox" checked={form.activo}
                                            onChange={(e) => setForm({ ...form, activo: e.target.checked })} />
                                        Usuario activo
                                    </label>
                                )}

                                {formError && <p style={{ color: 'var(--color-danger, #c0392b)', fontSize: '0.85rem' }}>{formError}</p>}

                                <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-sm)' }}>
                                    <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={cerrarModal}>Cancelar</button>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={busy}>
                                        {busy ? 'Guardando...' : 'Guardar'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Modal enroll alumno */}
                {enrollAbierto && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--spacing-md)'
                    }} onClick={cerrarEnroll}>
                        <div className="card" style={{ width: '100%', maxWidth: 420, padding: 'var(--spacing-xl)' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                                <h2 style={{ fontSize: '1.2rem' }}>Inscribir alumno</h2>
                                <button onClick={cerrarEnroll} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            </div>

                            <p style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.9rem' }}>
                                Inscribiendo a <strong>{enrollAlumno?.nombre} {enrollAlumno?.apellido}</strong> en:
                            </p>

                            <form onSubmit={confirmarEnroll} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                                <select required value={enrollProgramId} onChange={(e) => setEnrollProgramId(e.target.value)}
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                                    <option value="">Elegí un programa...</option>
                                    {programas.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                                </select>

                                {enrollError && <p style={{ color: 'var(--color-danger, #c0392b)', fontSize: '0.85rem' }}>{enrollError}</p>}

                                <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                                    <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={cerrarEnroll}>Cancelar</button>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={busy}>
                                        {busy ? 'Inscribiendo...' : 'Inscribir'}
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

export default UsersManager
