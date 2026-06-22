import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Users, Award, CheckCircle, GraduationCap, Laptop } from 'lucide-react'
import api from '../../api/axios'

const LandingPage = () => {
    const [cursos, setCursos] = useState([])

    // Cargamos los cursos publicados para mostrar en la landing
    useEffect(() => {
        api.get('/courses')
        .then(({ data }) => setCursos(data.cursos.slice(0, 3)))
        .catch(() => {}) // Si falla, la sección simplemente no muestra cursos
    }, [])

    return (
        <div>

        {/* ── HERO ── */}
        <section style={{
            background: `linear-gradient(135deg, var(--color-bg-dark) 0%, var(--color-primary) 60%, var(--color-secondary) 100%)`,
            minHeight: '90vh',
            display: 'flex', alignItems: 'center',
            position: 'relative', overflow: 'hidden',
        }}>
            {/* Círculo decorativo de fondo */}
            <div style={{
            position: 'absolute', right: -100, top: -100,
            width: 500, height: 500, borderRadius: '50%',
            background: 'rgba(255,255,255,0.04)',
            }} />
            <div style={{
            position: 'absolute', right: 80, bottom: -150,
            width: 300, height: 300, borderRadius: '50%',
            background: 'rgba(232,82,26,0.15)',
            }} />

            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ maxWidth: 650 }}>
                {/* Badge */}
                <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                padding: '8px 18px', borderRadius: 'var(--radius-full)',
                marginBottom: 'var(--spacing-xl)',
                }}>
                <span style={{ color: 'var(--color-secondary)', fontSize: '1rem' }}>★</span>
                <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: 500 }}>
                    Instituto de Apoyo Educativo — Río Tercero
                </span>
                </div>

                <h1 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
                fontWeight: 800, color: 'white',
                lineHeight: 1.1, marginBottom: 'var(--spacing-lg)',
                }}>
                Transformá desafíos
                <br />
                <span style={{ color: 'var(--color-secondary)' }}>en oportunidades</span>
                </h1>

                <p style={{
                color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem',
                lineHeight: 1.7, marginBottom: 'var(--spacing-2xl)',
                maxWidth: 520,
                }}>
                Preparación universitaria, coaching ontológico y acompañamiento
                personalizado para estudiantes que quieren dar el salto.{' '}
                <strong style={{ color: 'white' }}>#esporacá</strong>
                </p>

                <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
                <Link to="/cursos" className="btn btn-secondary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
                    Ver cursos <ArrowRight size={18} />
                </Link>
                <Link to="/registro" className="btn btn-outline" style={{
                    fontSize: '1rem', padding: '14px 32px',
                    borderColor: 'rgba(255,255,255,0.4)', color: 'white'
                }}>
                    Soy alumno
                </Link>
                </div>
            </div>
            </div>
        </section>

        {/* ── STATS ── */}
        <section style={{ background: 'var(--color-primary)', padding: 'var(--spacing-2xl) 0' }}>
            <div className="container">
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 'var(--spacing-xl)', textAlign: 'center'
            }}>
                {[
                { numero: '+200', label: 'Alumnos acompañados' },
                { numero: '3',    label: 'Carreras de ingreso' },
                { numero: '98%',  label: 'Tasa de aprobación' },
                { numero: '5★',   label: 'Calificación promedio' },
                ].map(stat => (
                <div key={stat.label}>
                    <div style={{
                    fontFamily: 'var(--font-heading)', fontWeight: 800,
                    fontSize: '2.5rem', color: 'white'
                    }}>{stat.numero}</div>
                    <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>{stat.label}</div>
                </div>
                ))}
            </div>
            </div>
        </section>

        {/* ── CÓMO FUNCIONA ── */}
        <section style={{ padding: 'var(--spacing-3xl) 0', background: 'var(--color-bg)' }}>
            <div className="container">
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-md)' }}>¿Cómo funciona?</h2>
                <p style={{ color: 'var(--color-text-muted)', maxWidth: 500, margin: '0 auto' }}>
                Dos formas de aprender con Unalome, adaptadas a tu situación
                </p>
            </div>

            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 'var(--spacing-xl)'
            }}>
                {/* Cursos online */}
                <div className="card" style={{ borderTop: '4px solid var(--color-secondary)' }}>
                <div style={{
                    width: 56, height: 56, borderRadius: 'var(--radius-md)',
                    background: 'rgba(232,82,26,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 'var(--spacing-lg)'
                }}>
                    <Laptop size={28} color="var(--color-secondary)" />
                </div>
                <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.25rem' }}>Cursos Online</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    {[
                    'Explorá nuestro catálogo de cursos',
                    'Realizá el pago por transferencia',
                    'Recibís acceso inmediato al contenido',
                    'Aprendé a tu ritmo, desde cualquier lugar',
                    ].map((paso, i) => (
                    <div key={i} style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'flex-start' }}>
                        <span style={{
                        minWidth: 24, height: 24, borderRadius: '50%',
                        background: 'var(--color-secondary)', color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.75rem', fontWeight: 700, flexShrink: 0
                        }}>{i + 1}</span>
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>{paso}</span>
                    </div>
                    ))}
                </div>
                <Link to="/cursos" className="btn btn-secondary" style={{ marginTop: 'var(--spacing-xl)', width: '100%', justifyContent: 'center' }}>
                    Ver cursos
                </Link>
                </div>

                {/* Aula virtual */}
                <div className="card" style={{ borderTop: '4px solid var(--color-primary)' }}>
                <div style={{
                    width: 56, height: 56, borderRadius: 'var(--radius-md)',
                    background: 'rgba(139,26,59,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 'var(--spacing-lg)'
                }}>
                    <GraduationCap size={28} color="var(--color-primary)" />
                </div>
                <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.25rem' }}>Programas Presenciales</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    {[
                    'Te inscribís en el instituto presencialmente',
                    'Recibís usuario y contraseña para el aula virtual',
                    'Accedés a materiales, videos y tareas online',
                    'Entregás trabajos y recibís correcciones del docente',
                    ].map((paso, i) => (
                    <div key={i} style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'flex-start' }}>
                        <span style={{
                        minWidth: 24, height: 24, borderRadius: '50%',
                        background: 'var(--color-primary)', color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.75rem', fontWeight: 700, flexShrink: 0
                        }}>{i + 1}</span>
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>{paso}</span>
                    </div>
                    ))}
                </div>
                <Link to="/registro" className="btn btn-outline" style={{ marginTop: 'var(--spacing-xl)', width: '100%', justifyContent: 'center' }}>
                    Acceder al aula
                </Link>
                </div>
            </div>
            </div>
        </section>

        {/* ── PROGRAMAS DESTACADOS ── */}
        <section style={{ padding: 'var(--spacing-3xl) 0', background: '#F3F4F6' }}>
            <div className="container">
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-md)' }}>Programas de Ingreso</h2>
                <p style={{ color: 'var(--color-text-muted)' }}>Inscripciones abiertas — Cupos limitados</p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 'var(--spacing-lg)'
            }}>
                {[
                { nombre: 'Ciencias Químicas', icon: '⚗️', desc: 'Preparación completa para el ingreso a Ciencias Químicas de la UNC.' },
                { nombre: 'Ciencias Económicas', icon: '📊', desc: 'Matemática, Estadística y más para tu ingreso a Económicas.' },
                { nombre: 'Ingenierías (UTN y Nacional)', icon: '⚙️', desc: 'Álgebra, Análisis y Física para las carreras de Ingeniería.' },
                ].map(prog => (
                <div key={prog.nombre} className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-md)' }}>{prog.icon}</div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-sm)', color: 'var(--color-primary)' }}>
                    Ingreso Universitario
                    </h3>
                    <h4 style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-md)' }}>{prog.nombre}</h4>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 'var(--spacing-lg)' }}>
                    {prog.desc}
                    </p>
                    <span style={{
                    display: 'inline-block',
                    background: 'rgba(232,82,26,0.1)', color: 'var(--color-secondary)',
                    padding: '6px 16px', borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem', fontWeight: 700
                    }}>Inscripciones Abiertas</span>
                </div>
                ))}
            </div>
            </div>
        </section>

        {/* ── CURSOS ONLINE ── */}
        {cursos.length > 0 && (
            <section style={{ padding: 'var(--spacing-3xl) 0' }}>
            <div className="container">
                <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: 'var(--spacing-2xl)',
                flexWrap: 'wrap', gap: 'var(--spacing-md)'
                }}>
                <h2 style={{ fontSize: '2rem' }}>Cursos Online</h2>
                <Link to="/cursos" style={{ color: 'var(--color-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    Ver todos <ArrowRight size={16} />
                </Link>
                </div>

                <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 'var(--spacing-lg)'
                }}>
                {cursos.map(curso => (
                    <Link key={curso.id} to={`/cursos/${curso.id}`} style={{ textDecoration: 'none' }}>
                    <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
                        {/* Imagen del curso */}
                        <div style={{
                        height: 160,
                        background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                        {curso.imagen
                            ? <img src={curso.imagen} alt={curso.titulo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <BookOpen size={48} color="rgba(255,255,255,0.5)" />
                        }
                        </div>
                        <div style={{ padding: 'var(--spacing-lg)' }}>
                        <h3 style={{ fontSize: '1.05rem', marginBottom: 'var(--spacing-sm)' }}>{curso.titulo}</h3>
                        <p style={{
                            color: 'var(--color-text-muted)', fontSize: '0.85rem',
                            marginBottom: 'var(--spacing-md)',
                            display: '-webkit-box', WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical', overflow: 'hidden'
                        }}>{curso.descripcion}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{
                            fontFamily: 'var(--font-heading)', fontWeight: 800,
                            fontSize: '1.3rem', color: 'var(--color-primary)'
                            }}>
                            ${curso.precio.toLocaleString('es-AR')}
                            </span>
                            <span style={{
                            background: 'var(--color-secondary)', color: 'white',
                            padding: '6px 14px', borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem', fontWeight: 600
                            }}>Ver curso</span>
                        </div>
                        </div>
                    </div>
                    </Link>
                ))}
                </div>
            </div>
            </section>
        )}

        {/* ── CTA FINAL ── */}
        <section style={{
            padding: 'var(--spacing-3xl) 0',
            background: `linear-gradient(135deg, var(--color-primary), var(--color-bg-dark))`,
            textAlign: 'center'
        }}>
            <div className="container">
            <h2 style={{ color: 'white', fontSize: '2.2rem', marginBottom: 'var(--spacing-md)' }}>
                ¿Listo para dar el salto?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1.1rem', marginBottom: 'var(--spacing-2xl)' }}>
                Contactanos hoy y empezamos a trabajar juntos
            </p>
            <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
                <a
                href="https://wa.me/543571318041"
                target="_blank" rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ fontSize: '1rem', padding: '14px 32px' }}
                >
                WhatsApp
                </a>
                <Link to="/cursos" className="btn" style={{
                fontSize: '1rem', padding: '14px 32px',
                background: 'rgba(255,255,255,0.1)', color: 'white',
                backdropFilter: 'blur(10px)'
                }}>
                Ver cursos
                </Link>
            </div>
            </div>
        </section>

        </div>
    )
}

export default LandingPage
