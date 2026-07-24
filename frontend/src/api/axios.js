// ============================================================
// AXIOS — Cliente HTTP configurado para Unalome
// ============================================================
// En lugar de usar fetch() directamente en cada componente,
// usamos una instancia de Axios preconfigurada con:
//   - baseURL → no repetimos la URL del backend en cada request
//   - Interceptor de request → adjunta el JWT automáticamente
//   - Interceptor de response → maneja errores globalmente
// ============================================================

import axios from 'axios'

const api = axios.create({
  // En desarrollo, Vite proxy redirige /api a localhost:3001
  // En producción, apunta al dominio del backend
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000, // 15 segundos máximo por request
  headers: {
    'Content-Type': 'application/json',
  }
})

// ============================================================
// INTERCEPTOR DE REQUEST
// Se ejecuta antes de cada request — adjunta el token JWT
// ============================================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('unalome_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ============================================================
// INTERCEPTOR DE RESPONSE
// Se ejecuta cuando llega la respuesta (o el error)
// ============================================================
api.interceptors.response.use(
  // Respuesta exitosa — la pasamos tal cual
  (response) => response,

  // Error — lo procesamos antes de que llegue al componente
  (error) => {
    const { response } = error

    if (!response) {
      // Sin respuesta → problema de red o servidor caído
      return Promise.reject({
        message: 'No se pudo conectar con el servidor. Verificá tu conexión.'
      })
    }

    // Token expirado → limpiamos storage y redirigimos al login
    if (response.status === 401 && response.data?.code === 'TOKEN_EXPIRED') {
      localStorage.removeItem('unalome_token')
      localStorage.removeItem('unalome_user')
      window.location.href = '/login?expired=true'
      return Promise.reject(response.data)
    }

    // Para el resto de errores, normalizamos siempre a { message, code?, detalles? }
    // El backend responde { error: "texto" } (validaciones y errores de service
    // por igual), así que acá lo convertimos a la forma que usan los componentes.
    return Promise.reject({
      message: response.data?.error || 'Error inesperado.',
      code: response.data?.code,
      detalles: response.data?.detalles,
    })
  }
)

export default api