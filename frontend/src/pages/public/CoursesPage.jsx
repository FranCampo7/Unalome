import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Search } from 'lucide-react'
import api from '../../api/axios'

const CoursesPage = () => {
    const [cursos, setCursos]   = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError]     = useState(null)
    const [search, setSearch]   = useState('')

    useEffect(() => {
        api.get('/courses')
            .then(({ data }) => setCursos(data.cursos || []))
            .catch((err) => setError(err.message || 'No se pudieron cargar los cursos.'))
            .finally(() => setLoading(false))
    }, [])

    const cursosFiltrados = cursos.filter(c =>
        !search || c.titulo.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
            <div className="container">

                {/* Header */}
                <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto var(--spacing-2xl)' }}>
                    <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: 'var(--spacing-sm)' }}>
                        Nuestros Cursos
                    </h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>
                        Explorá el catálogo de cursos online de Unalome y empezá a aprender a tu ritmo.
                    </p>
                </div>

                {/* Búsqueda */}
                <div style={{ maxWidth: 420, margin: '0 auto var(--spacing-2xl)', position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Buscar curso..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ width: '100%', padding: '12px 14px 12px 38px', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}
                    />
                </div>

                {error && (
                    <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)', borderLeft: '4px solid var(--color-danger, #c0392b)', maxWidth: 600, margin: '0 auto var(--spacing-lg)' }}>
                        <p style={{ color: 'var(--color-danger, #c0392b)' }}>{error}</p>
                    </div>
                )}

                {loading ? (
                    <div className="page-loading"><div className="spinner" /></div>
                ) : cursosFiltrados.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)', maxWidth: 480, margin: '0 auto' }}>
                        <BookOpen size={40} color="var(--color-border)" style={{ margin: '0 auto var(--spacing-md)' }} />
                        <p style={{ color: 'var(--color-text-muted)' }}>
                            {search ? 'No encontramos cursos con ese nombre.' : 'Todavía no hay cursos publicados.'}
                        </p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: 'var(--spacing-lg)'
                    }}>
                        {cursosFiltrados.map(curso => (
                            <Link key={curso.id} to={`/cursos/${curso.id}`} style={{ textDecoration: 'none' }}>
                                <div className="card" style={{ overflow: 'hidden', padding: 0, height: '100%' }}>
                                    <div style={{
                                        height: 160,
                                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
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
                )}
            </div>
        </div>
    )
}

export default CoursesPage
