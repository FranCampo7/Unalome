import { Link } from 'react-router-dom'
import { MapPin, Phone, Instagram } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const Footer = () => {
    const { usuario } = useAuth()
    return (
        <footer style={{
        background: 'var(--color-bg-dark)',
        color: 'rgba(255,255,255,0.75)',
        padding: 'var(--spacing-3xl) 0 var(--spacing-xl)',
        marginTop: 'var(--spacing-3xl)',
        }}>
        <div className="container">
            <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--spacing-2xl)',
            marginBottom: 'var(--spacing-2xl)',
            }}>

            {/* Columna 1 — Marca */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'var(--spacing-md)' }}>
                <div style={{
                    width: 36, height: 36,
                    background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-heading)', fontWeight: 800,
                    color: 'white', fontSize: '1.1rem'
                }}>U</div>
                <span style={{
                    fontFamily: 'var(--font-heading)', fontWeight: 800,
                    color: 'white', fontSize: '1.1rem'
                }}>UNALOME</span>
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 'var(--spacing-md)' }}>
                Instituto de Apoyo Educativo y Coaching Ontológico Profesional.
                </p>
                <p style={{
                fontFamily: 'var(--font-heading)', fontWeight: 700,
                color: 'var(--color-secondary)', fontSize: '0.95rem'
                }}>
                Transformá desafíos en oportunidades.
                </p>
                <p style={{ fontSize: '0.85rem', opacity: 0.6 }}>#esporacá</p>
            </div>

            {/* Columna 2 — Links */}
            <div>
                <h4 style={{
                fontFamily: 'var(--font-heading)', color: 'white',
                marginBottom: 'var(--spacing-md)', fontSize: '0.95rem',
                textTransform: 'uppercase', letterSpacing: '1px'
                }}>Plataforma</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                <Link to="/cursos" style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem' }}>
                    Cursos online
                </Link>
                {!usuario ? (
                    <>
                    <Link to="/login" style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem' }}>
                        Acceso alumnos
                    </Link>
                    <Link to="/registro" style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem' }}>
                        Crear cuenta
                    </Link>
                    </>
                ) : (
                    <Link
                    to={usuario.rol === 'ADMIN' ? '/admin' : usuario.rol === 'DOCENTE' ? '/docente' : '/alumno'}
                    style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem' }}
                    >
                    Ir al panel
                    </Link>
                )}
                </div>
            </div>

            {/* Columna 3 — Programas */}
            <div>
                <h4 style={{
                fontFamily: 'var(--font-heading)', color: 'white',
                marginBottom: 'var(--spacing-md)', fontSize: '0.95rem',
                textTransform: 'uppercase', letterSpacing: '1px'
                }}>Programas</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                {[
                    'Ingreso Universitario — Ciencias Químicas',
                    'Ingreso Universitario — Ciencias Económicas',
                    'Ingreso Universitario — Ingenierías',
                ].map(prog => (
                    <span key={prog} style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem' }}>
                    {prog}
                    </span>
                ))}
                </div>
            </div>

            {/* Columna 4 — Contacto */}
            <div>
                <h4 style={{
                fontFamily: 'var(--font-heading)', color: 'white',
                marginBottom: 'var(--spacing-md)', fontSize: '0.95rem',
                textTransform: 'uppercase', letterSpacing: '1px'
                }}>Contacto</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <MapPin size={16} style={{ marginTop: 2, flexShrink: 0, color: 'var(--color-secondary)' }} />
                    <span style={{ fontSize: '0.9rem' }}>Bolivar 527, Río Tercero, Córdoba</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Phone size={16} style={{ flexShrink: 0, color: 'var(--color-secondary)' }} />
                    <a href="tel:+5435713180401" style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)' }}>
                    (3571) 318041
                    </a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Instagram size={16} style={{ flexShrink: 0, color: 'var(--color-secondary)' }} />
                    <a
                        href="https://instagram.com/unalome.riotercero"
                        target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)' }}
                    >@unalome.riotercero</a>
                </div>
                </div>
            </div>
            </div>

            {/* Bottom bar */}
            <div style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: 'var(--spacing-lg)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            flexWrap: 'wrap', gap: 'var(--spacing-sm)'
            }}>
            <p style={{ fontSize: '0.85rem', opacity: 0.5 }}>
                © {new Date().getFullYear()} Unalome. Todos los derechos reservados.
            </p>
            <p style={{ fontSize: '0.85rem', opacity: 0.4 }}>
                Desarrollado por <span style={{ color: 'var(--color-secondary)' }}>Nova Codding</span>
            </p>
            </div>
        </div>
        </footer>
    )
}

export default Footer