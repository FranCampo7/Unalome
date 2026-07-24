import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Send, MessageCircle, User } from 'lucide-react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

// Refresco simple por polling — suficiente para un chat 1:1 básico
// sin necesidad de sockets.
const POLL_MS = 5000

const iniciales = (nombre = '', apellido = '') =>
    `${nombre[0] || ''}${apellido[0] || ''}`.toUpperCase()

const ChatPage = () => {
    const { userId: otroUserIdParam } = useParams()
    const navigate = useNavigate()
    const { usuario } = useAuth()

    const [chats, setChats]           = useState([])
    const [chatActivo, setChatActivo] = useState(null) // { id, participants, messages }
    const [mensaje, setMensaje]       = useState('')
    const [loading, setLoading]       = useState(true)
    const [enviando, setEnviando]     = useState(false)
    const [error, setError]           = useState('')

    const bottomRef = useRef(null)

    // Cargamos la lista de chats existentes
    const cargarChats = async () => {
        try {
            const { data } = await api.get('/chat')
            setChats(data.chats)
        } catch (err) {
            setError(err.message || 'No se pudieron cargar tus conversaciones.')
        }
    }

    useEffect(() => {
        cargarChats().finally(() => setLoading(false))
    }, [])

    // Si hay :userId en la URL, abrimos (o creamos) el chat con esa persona
    useEffect(() => {
        if (!otroUserIdParam) { setChatActivo(null); return }
        const otroUserId = parseInt(otroUserIdParam)
        if (isNaN(otroUserId)) return

        let cancelado = false
        const abrir = async () => {
            try {
                const { data } = await api.get(`/chat/with/${otroUserId}`)
                if (cancelado) return
                setChatActivo(data.chat)
                await api.put(`/chat/${data.chat.id}/read`)
                cargarChats()
            } catch (err) {
                if (!cancelado) setError(err.message || 'No se pudo abrir la conversación.')
            }
        }
        abrir()
        return () => { cancelado = true }
    }, [otroUserIdParam])

    // Polling del chat abierto para simular tiempo real
    useEffect(() => {
        if (!chatActivo) return
        const interval = setInterval(async () => {
            try {
                const otro = chatActivo.participants.find(p => p.user.id !== usuario.id)?.user
                if (!otro) return
                const { data } = await api.get(`/chat/with/${otro.id}`)
                setChatActivo(data.chat)
            } catch { /* silencioso — no interrumpimos al usuario por un poll fallido */ }
        }, POLL_MS)
        return () => clearInterval(interval)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chatActivo?.id])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [chatActivo?.messages])

    const abrirChat = (otroUserId) => navigate(`/chat/${otroUserId}`)

    const enviar = async (e) => {
        e.preventDefault()
        if (!mensaje.trim() || !chatActivo) return
        const otro = chatActivo.participants.find(p => p.user.id !== usuario.id)?.user
        if (!otro) return

        setEnviando(true)
        setError('')
        try {
            const { data } = await api.post(`/chat/${chatActivo.id}/messages`, {
                receiverId: otro.id,
                contenido: mensaje,
            })
            setChatActivo(prev => ({ ...prev, messages: [data.message, ...prev.messages] }))
            setMensaje('')
            cargarChats()
        } catch (err) {
            setError(err.message || 'No se pudo enviar el mensaje.')
        } finally {
            setEnviando(false)
        }
    }

    if (loading) return <div className="page-loading"><div className="spinner" /></div>

    const mensajesOrdenados = chatActivo ? [...chatActivo.messages].reverse() : []
    const otroEnChatActivo = chatActivo?.participants.find(p => p.user.id !== usuario.id)?.user

    return (
        <div style={{ padding: 'var(--spacing-2xl) 0' }}>
            <div className="container">
                <h1 style={{ fontSize: '1.6rem', marginBottom: 'var(--spacing-xl)' }}>Mensajes</h1>

                {error && <div className="error-message" style={{ marginBottom: 'var(--spacing-lg)' }}>{error}</div>}

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(220px, 320px) 1fr',
                    gap: 'var(--spacing-xl)',
                    minHeight: 480,
                }}>
                    {/* Lista de chats */}
                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        {chats.length === 0 ? (
                            <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                <MessageCircle size={32} style={{ margin: '0 auto var(--spacing-sm)' }} />
                                <p style={{ fontSize: '0.9rem' }}>Todavía no tenés conversaciones.</p>
                            </div>
                        ) : (
                            chats.map(chat => {
                                const otro = chat.participants[0]?.user
                                const ultimoMensaje = chat.messages[0]
                                const activo = otro?.id === otroEnChatActivo?.id
                                return (
                                    <button
                                        key={chat.id}
                                        onClick={() => otro && abrirChat(otro.id)}
                                        style={{
                                            width: '100%', display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                                            padding: 'var(--spacing-md)', textAlign: 'left',
                                            background: activo ? 'rgba(139,26,59,0.06)' : 'transparent',
                                            borderBottom: '1px solid var(--color-border)',
                                        }}
                                    >
                                        <div style={{
                                            width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                                            background: 'var(--color-primary)', color: 'white',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 700, fontSize: '0.85rem',
                                        }}>
                                            {iniciales(otro?.nombre, otro?.apellido) || <User size={16} />}
                                        </div>
                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                                {otro?.nombre} {otro?.apellido}
                                            </p>
                                            <p style={{
                                                fontSize: '0.8rem', color: 'var(--color-text-muted)',
                                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                            }}>
                                                {ultimoMensaje?.contenido || 'Sin mensajes todavía'}
                                            </p>
                                        </div>
                                    </button>
                                )
                            })
                        )}
                    </div>

                    {/* Conversación activa */}
                    <div className="card" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
                        {!chatActivo ? (
                            <div style={{
                                flex: 1, display: 'flex', flexDirection: 'column',
                                alignItems: 'center', justifyContent: 'center',
                                color: 'var(--color-text-muted)', padding: 'var(--spacing-2xl)',
                            }}>
                                <MessageCircle size={40} style={{ marginBottom: 'var(--spacing-md)' }} />
                                <p>Elegí una conversación para empezar a chatear.</p>
                            </div>
                        ) : (
                            <>
                                <div style={{
                                    padding: 'var(--spacing-md) var(--spacing-lg)',
                                    borderBottom: '1px solid var(--color-border)', fontWeight: 700,
                                }}>
                                    {otroEnChatActivo?.nombre} {otroEnChatActivo?.apellido}
                                </div>

                                <div style={{
                                    flex: 1, overflowY: 'auto', padding: 'var(--spacing-lg)',
                                    display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)',
                                    maxHeight: 420,
                                }}>
                                    {mensajesOrdenados.length === 0 ? (
                                        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 'var(--spacing-xl)' }}>
                                            Todavía no hay mensajes. ¡Escribí el primero!
                                        </p>
                                    ) : (
                                        mensajesOrdenados.map(msg => {
                                            const esMio = msg.senderId === usuario.id
                                            return (
                                                <div key={msg.id} style={{
                                                    alignSelf: esMio ? 'flex-end' : 'flex-start',
                                                    maxWidth: '75%',
                                                    background: esMio ? 'var(--color-primary)' : 'var(--color-bg)',
                                                    color: esMio ? 'white' : 'inherit',
                                                    padding: '8px 14px', borderRadius: 'var(--radius-md)',
                                                    fontSize: '0.9rem',
                                                }}>
                                                    {msg.contenido}
                                                    <div style={{
                                                        fontSize: '0.7rem', marginTop: 4,
                                                        opacity: 0.7, textAlign: 'right',
                                                    }}>
                                                        {new Date(msg.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            )
                                        })
                                    )}
                                    <div ref={bottomRef} />
                                </div>

                                <form onSubmit={enviar} style={{
                                    display: 'flex', gap: 'var(--spacing-sm)',
                                    padding: 'var(--spacing-md)', borderTop: '1px solid var(--color-border)',
                                }}>
                                    <input
                                        className="input"
                                        placeholder="Escribí un mensaje..."
                                        value={mensaje}
                                        onChange={e => setMensaje(e.target.value)}
                                        style={{ flex: 1 }}
                                    />
                                    <button className="btn btn-primary" type="submit" disabled={enviando || !mensaje.trim()}>
                                        <Send size={18} />
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChatPage
