import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'

const LoginPage = () => {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [form, setForm]       = useState({ email: '', password: '' })
    const [showPass, setShowPass] = useState(false)
    const [loading, setLoading]  = useState(false)
    const [error, setError]      = useState('')

    // Si viene de un token expirado, mostramos aviso
    const tokenExpirado = searchParams.get('expired') === 'true'

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
        setError('') // Limpiamos el error al escribir
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
        const { data } = await api.post('/auth/login', form)
        login(data.token, data.usuario)

        // Redirigimos según el rol
        if (data.usuario.rol === 'ADMIN')   return navigate('/admin')
        if (data.usuario.rol === 'DOCENTE') return navigate('/docente')
        navigate('/alumno')

        } catch (err) {
        setError(err.message || 'Error al iniciar sesión.')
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
            width: '100%', maxWidth: 440,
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
            <h1 style={{ fontSize: '1.6rem', marginBottom: 'var(--spacing-xs)' }}>Bienvenido</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                Ingresá a tu cuenta de Unalome
            </p>
            </div>

            {/* Aviso token expirado */}
            {tokenExpirado && (
            <div className="error-message" style={{ marginBottom: 'var(--spacing-lg)' }}>
                Tu sesión expiró. Por favor iniciá sesión nuevamente.
            </div>
            )}

            {/* Error general */}
            {error && (
            <div className="error-message" style={{ marginBottom: 'var(--spacing-lg)' }}>
                {error}
            </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>

            <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                Email
                </label>
                <input
                className="input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="tu@email.com"
                required
                autoComplete="email"
                />
            </div>

            <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '0.9rem' }}>
                Contraseña
                </label>
                <div style={{ position: 'relative' }}>
                <input
                    className="input"
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Tu contraseña"
                    required
                    autoComplete="current-password"
                    style={{ paddingRight: 44 }}
                />
                <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)'
                    }}
                >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
                </div>
            </div>

            <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
            >
                {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                    Ingresando...
                </span>
                ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <LogIn size={18} /> Ingresar
                </span>
                )}
            </button>
            </form>

            {/* Footer del form */}
            <div style={{ textAlign: 'center', marginTop: 'var(--spacing-xl)' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                ¿No tenés cuenta?{' '}
                <Link to="/registro" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                Registrate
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

export default LoginPage