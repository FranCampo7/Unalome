// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        // Proxy → redirige /api al backend en desarrollo
        // Así el frontend hace fetch('/api/auth/login') sin hardcodear localhost:3001
        proxy: {
        '/api': {
            target: 'http://localhost:3001',
            changeOrigin: true,
        },
        '/uploads': {
            target: 'http://localhost:3001',
            changeOrigin: true,
        }
        }
    }
})