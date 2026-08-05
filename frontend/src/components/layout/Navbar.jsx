import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, ShoppingCart, LogOut, User, BookOpen, GraduationCap } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import useCartStore from '../../store/cartStore'

const Navbar = () => {
    const { usuario, logout, esAdmin, esDocente, esAlumno } = useAuth()
    const items = useCartStore(state => state.items)
    const totalItems = items.length
    const navigate   = useNavigate()
    const location   = useLocation()
    const [menuOpen, setMenuOpen] = useState(false)

const handleLogout = () => {
        logout()
        navigate('/')
        setMenuOpen(false)
    }

const isActive = (path) => location.pathname === path

    return (
        <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        backgroundColor: 'var(--color-bg-dark)',
        height: 'var(--navbar-height)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.25)',
        }}>
        <div className="container" style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', height: '100%'
        }}>

            {/* Logo */}
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
                width: 38, height: 38,
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                borderRadius: 'var(--radius-sm)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-heading)', fontWeight: 800,
                color: 'white', fontSize: '1.2rem'
            }}>U</div>
            <span style={{
                fontFamily: 'var(--font-heading)', fontWeight: 800,
                color: 'white', fontSize: '1.25rem', letterSpacing: '-0.5px'
            }}>UNALOME</span>
            </Link>

            {/* Links desktop */}
            <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-lg)' }}>
            <NavLink to="/cursos" active={isActive('/cursos')}>Cursos</NavLink>

            {/* Links según rol */}
            {esAlumno && (
                <>
                <NavLink to="/alumno" active={location.pathname.startsWith('/alumno')}>Mi Aula</NavLink>
                <NavLink to="/alumno/entregas" active={isActive('/alumno/entregas')}>Mis Entregas</NavLink>
                </>
            )}
            {(esDocente || esAdmin) && (
                <NavLink to="/docente" active={location.pathname.startsWith('/docente')}>Mis Programas</NavLink>
            )}
            {esAdmin && (
                <NavLink to="/admin" active={location.pathname.startsWith('/admin')}>Admin</NavLink>
            )}
            {(esAlumno || esDocente) && (
                <NavLink to="/chat" active={location.pathname.startsWith('/chat')}>Mensajes</NavLink>
            )}
            </div>

            {/* Acciones derecha */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>

            {/* Carrito */}
            <Link to="/carrito" style={{ position: 'relative', color: 'white', opacity: 0.85 }}
                className="hide-mobile">
                <ShoppingCart size={22} />
                {totalItems > 0 && (
                <span style={{
                    position: 'absolute', top: -8, right: -8,
                    background: 'var(--color-secondary)',
                    color: 'white', borderRadius: '50%',
                    width: 18, height: 18,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 700
                }}>{totalItems}</span>
                )}
            </Link>

            {/* Usuario logueado */}
            {usuario ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                <div className="hide-mobile" style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'rgba(255,255,255,0.08)',
                    padding: '6px 14px', borderRadius: 'var(--radius-full)',
                }}>
                    <User size={16} color="white" />
                    <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: 500 }}>
                    {usuario.nombre}
                    </span>
                    <span style={{
                    background: 'var(--color-primary)', color: 'white',
                    padding: '2px 8px', borderRadius: 'var(--radius-full)',
                    fontSize: '0.7rem', fontWeight: 700
                    }}>{usuario.rol}</span>
                </div>
                <button onClick={handleLogout} className="hide-mobile" style={{
                    color: 'rgba(255,255,255,0.7)', display: 'flex',
                    alignItems: 'center', gap: 6, fontSize: '0.9rem'
                }}>
                    <LogOut size={16} /> Salir
                </button>
                </div>
            ) : (
                <div className="hide-mobile" style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                <Link to="/login" style={{
                    color: 'rgba(255,255,255,0.85)', fontWeight: 500,
                    padding: '8px 16px', fontSize: '0.9rem'
                }}>Ingresar</Link>
                <Link to="/registro" className="btn btn-secondary" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
                    Registrarse
                </Link>
                </div>
            )}

            {/* Hamburger mobile */}
            <button
                onClick={() => setMenuOpen(!menuOpen)}
                style={{ color: 'white', display: 'flex' }}
                className="hide-desktop"
            >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            </div>
        </div>

        {/* Menú mobile */}
        {menuOpen && (
            <div style={{
            position: 'absolute', top: 'var(--navbar-height)', left: 0, right: 0,
            background: 'var(--color-bg-dark)',
            padding: 'var(--spacing-lg)',
            display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            borderTop: '1px solid rgba(255,255,255,0.08)'
            }}>
            <MobileLink to="/cursos" onClick={() => setMenuOpen(false)}>📚 Cursos</MobileLink>
            <MobileLink to="/carrito" onClick={() => setMenuOpen(false)}>🛒 Carrito ({totalItems})</MobileLink>

            {esAlumno && (
                <>
                <MobileLink to="/alumno" onClick={() => setMenuOpen(false)}>🎓 Mi Aula</MobileLink>
                <MobileLink to="/alumno/entregas" onClick={() => setMenuOpen(false)}>📝 Mis Entregas</MobileLink>
                </>
            )}
            {(esDocente || esAdmin) && (
                <MobileLink to="/docente" onClick={() => setMenuOpen(false)}>👨‍🏫 Mis Programas</MobileLink>
            )}
            {esAdmin && (
                <MobileLink to="/admin" onClick={() => setMenuOpen(false)}>⚙️ Admin</MobileLink>
            )}
            {(esAlumno || esDocente) && (
                <MobileLink to="/chat" onClick={() => setMenuOpen(false)}>💬 Mensajes</MobileLink>
            )}

            {usuario ? (
                <button onClick={handleLogout} style={{
                color: 'rgba(255,255,255,0.7)', textAlign: 'left',
                padding: '8px 0', fontSize: '1rem'
                }}>🚪 Cerrar sesión</button>
            ) : (
                <>
                <MobileLink to="/login" onClick={() => setMenuOpen(false)}>Ingresar</MobileLink>
                <MobileLink to="/registro" onClick={() => setMenuOpen(false)}>Registrarse</MobileLink>
                </>
            )}
            </div>
        )}
        </nav>
    )
}

// Sub-componentes internos
const NavLink = ({ to, children, active }) => (
    <Link to={to} style={{
        color: active ? 'white' : 'rgba(255,255,255,0.7)',
        fontWeight: active ? 600 : 400,
        fontSize: '0.95rem',
        transition: 'var(--transition)',
        borderBottom: active ? '2px solid var(--color-secondary)' : '2px solid transparent',
        paddingBottom: 4,
    }}>{children}</Link>
)

const MobileLink = ({ to, children, onClick }) => (
    <Link to={to} onClick={onClick} style={{
        color: 'rgba(255,255,255,0.85)', fontSize: '1rem',
        padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)'
    }}>{children}</Link>
)

export default Navbar