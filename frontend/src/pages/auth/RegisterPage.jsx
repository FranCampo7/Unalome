import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'

const RegisterPage = () => {
    const { login } = useAuth()
    const navigate  = useNavigate()

    const [form, setForm] = useState({
        nombre: '', apellido: '', email: '', password: '', confirmar: ''
    })
    const [showPass, setShowPass]   = useState(false)
    const [loading, setLoading]     = useState(false)
    const [error, setError]         = useState('')
    const [errores, setErrores]     = useState({})

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
        setErrores({ ...errores, [e.target.name]: '' })
        setError('')
    }

    const validar = () => {
        const nuevosErrores = {}
        if (!form.nombre.trim())    nuevosErrores.nombre   = 'El nombre es requerido.'
        if (!form.apellido.trim())  nuevosErrores.apellido = 'El apellido es requerido.'
        if (!form.email.trim())     nuevosErrores.email    = 'El email es requerido.'
        if (form.password.length < 8) nuevosErrores.password = 'Mínimo 8 caracteres.'
        if (!/[A-Z]/.test(form.password)) nuevosErrores.password = 'Debe tener al menos una mayúscula.'
        if (!/[0-9]/.test(form.password)) nuevosErrores.password = 'Debe tener al menos un número.'
        if (form.password !== form.confirmar) nuevosErrores.confirmar = 'Las contraseñas no coinciden.'
        setErrores(nuevosErrores)
        return Object.keys(nuevosErrores).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validar()) return

        setLoading(true)
        setError('')

        try {
        const { data } = await api.post('/auth/register', {
            nombre:   form.nombre,
            apellido: form.apellido,
            email:    form.email,
            password: form.password,
        })
        login(data.token, data.usuario)
        navigate('/alumno')

        } catch (err) {
        setError(err.message || 'Error al crear la cuenta.')
        } finally {
        setLoading(false)
        }
    }

    return (
        <div style={{
        minHeight: 'calc(100vh - var(--navbar-height))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, var(--color-bg-dark) 0%, var(--color-primary) 100%)',
        padding: 'var(--spacing-xl)',
        }}>
        <div style={{
            width: '100%', maxWidth: 480,
            background: 'white', borderRadius: 'var(--radius-lg)',
            padding: 'var(--spacing-2xl)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
            <div style={{
                width: 56, height: 56, margin: '0 auto var(--spacing-md)',
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-heading)', fontWeight: 800,
                color: 'white', fontSize: '1.5rem'
            }}>U</div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: 'var(--spacing-xs)' }}>Crear cuenta</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                Registrate para acceder al aula virtual
            </p>
            </div>

            {error && (
            <div className="error-message" style={{ marginBottom: 'var(--spacing-lg)' }}>
                {error}
            </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>

            {/* Nombre y Apellido en fila */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
                <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    Nombre
                </label>
                <input
                    className={`input ${errores.nombre ? 'error' : ''}`}
                    type="text" name="nombre"
                    value={form.nombre} onChange={handleChange}
                    placeholder="Juan"
                />
                {errores.nombre && <p style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: 4 }}>{errores.nombre}</p>}
                </div>
                <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                    Apellido
                </label>
                <input
                    className={`input ${errores.apellido ? 'error' : ''}`}
                    type="text" name="apellido"
                    value={form.apellido} onChange={handleChange}
                    placeholder="Pérez"
                />
                {errores.apellido && <p style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: 4 }}>{errores.apellido}</p>}
                </div>
            </div>

            <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                Email
                </label>
                <input
                className={`input ${errores.email ? 'error' : ''}`}
                type="email" name="email"
                value={form.email} onChange={handleChange}
                placeholder="tu@email.com"
                autoComplete="email"
                />
                {errores.email && <p style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: 4 }}>{errores.email}</p>}
            </div>

            <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                Contraseña
                </label>
                <div style={{ position: 'relative' }}>
                <input
                    className={`input ${errores.password ? 'error' : ''}`}
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password} onChange={handleChange}
                    placeholder="Mínimo 8 caracteres, una mayúscula y un número"
                    style={{ paddingRight: 44 }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)', color: 'var(--color-text-muted)'
                }}>
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
                </div>
                {errores.password && <p style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: 4 }}>{errores.password}</p>}
            </div>

            <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                Confirmar contraseña
                </label>
                <input
                className={`input ${errores.confirmar ? 'error' : ''}`}
                type={showPass ? 'text' : 'password'}
                name="confirmar"
                value={form.confirmar} onChange={handleChange}
                placeholder="Repetí tu contraseña"
                />
                {errores.confirmar && <p style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: 4 }}>{errores.confirmar}</p>}
            </div>

            <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 'var(--spacing-sm)' }}
            >
                {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                    Creando cuenta...
                </span>
                ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <UserPlus size={18} /> Crear cuenta
                </span>
                )}
            </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 'var(--spacing-xl)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                ¿Ya tenés cuenta?{' '}
                <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                Ingresá
                </Link>
            </p>
            <p style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.85rem' }}>
                <Link to="/" style={{ color: 'var(--color-text-muted)' }}>
                ← Volver al inicio
                </Link>
            </p>
            </div>

        </div>
        </div>
    )
}

export default RegisterPage