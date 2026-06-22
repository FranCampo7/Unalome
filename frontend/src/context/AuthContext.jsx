// ============================================================
// AUTH CONTEXT — Estado global del usuario logueado
// ============================================================
// Provee a toda la app información sobre quién está logueado
// y funciones para login/logout.
// Persiste en localStorage para sobrevivir recargas de página.
// ============================================================

import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario]   = useState(null)
  const [loading, setLoading]   = useState(true)
  // loading=true mientras verificamos si hay un token guardado

  // Al montar la app, verificamos si hay una sesión guardada
  useEffect(() => {
    const initAuth = async () => {
      const token    = localStorage.getItem('unalome_token')
      const userData = localStorage.getItem('unalome_user')

      if (token && userData) {
        try {
          // Verificamos que el token sigue siendo válido
          // consultando /api/auth/me al backend
          const { data } = await api.get('/auth/me')
          setUsuario(data.usuario)
        } catch {
          // Token inválido o expirado → limpiamos
          localStorage.removeItem('unalome_token')
          localStorage.removeItem('unalome_user')
          setUsuario(null)
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = (token, userData) => {
    localStorage.setItem('unalome_token', token)
    localStorage.setItem('unalome_user', JSON.stringify(userData))
    setUsuario(userData)
  }

  const logout = () => {
    localStorage.removeItem('unalome_token')
    localStorage.removeItem('unalome_user')
    setUsuario(null)
  }

  // Helpers de rol para usar en cualquier componente
  const esAdmin   = usuario?.rol === 'ADMIN'
  const esDocente = usuario?.rol === 'DOCENTE'
  const esAlumno  = usuario?.rol === 'ALUMNO'

  return (
    <AuthContext.Provider value={{ usuario, login, logout, loading, esAdmin, esDocente, esAlumno }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook personalizado — más limpio que usar useContext directamente
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}