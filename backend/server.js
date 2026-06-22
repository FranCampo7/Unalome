// ============================================================
// SERVER.JS — Entry point del backend Unalome
// ============================================================
// Este es el primer archivo que ejecuta Node cuando corrés:
//   npm run dev   (desarrollo)
//   npm start     (producción)
//
// Su única responsabilidad es:
//   1. Cargar las variables de entorno (.env)
//   2. Importar la app de Express (configurada en app.js)
//   3. Conectar Prisma a la base de datos
//   4. Poner el servidor a escuchar en el puerto
//
// Separamos server.js de app.js deliberadamente:
//   - app.js  → QUÉ hace la aplicación (rutas, middlewares)
//   - server.js → DÓNDE y CÓMO corre (puerto, DB, arranque)
// Esta separación facilita los tests unitarios en el futuro
// (podés importar app.js sin arrancar el servidor real)
// ============================================================

// "dotenv" lee el archivo .env y carga cada variable en process.env
// DEBE ser la primera línea — antes de cualquier import que use process.env
import 'dotenv/config'

// Importamos la app de Express (la configuramos en el próximo archivo)
import app from './src/app.js'

// Importamos el cliente de Prisma — nuestra conexión a PostgreSQL
// PrismaClient es una clase que Prisma genera automáticamente
// basándose en tu schema.prisma
import { PrismaClient } from '@prisma/client'
import fs from 'fs'

// Creamos UNA sola instancia de PrismaClient para toda la app
// Esto es importante: Prisma maneja un connection pool internamente.
// Si creás múltiples instancias (una por archivo), abrís demasiadas
// conexiones a la DB y el servidor se cae.
// La solución: una instancia global, compartida por todos los módulos.
const prisma = new PrismaClient()

// Leemos el puerto del .env — si no existe, usamos 3001 como fallback
// El || es el operador "o": si PORT es undefined/null/vacío, usa 3001
const PORT = process.env.PORT || 3001

// Crear carpetas de uploads si no existen
const uploadDirs = ['uploads', 'uploads/submissions']
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
    console.log(`📁 Carpeta creada: ${dir}`)
  }
})
// ============================================================
// FUNCIÓN DE ARRANQUE
// Usamos una función async porque conectar a la DB es asíncrono
// (lleva tiempo — hay que esperar a que PostgreSQL responda)
// ============================================================
async function main() {
    try { 
    // Intentamos conectar a PostgreSQL
    // Si DATABASE_URL está mal o la DB no existe, esto lanza un error
    await prisma.$connect()
    console.log('✅ Base de datos conectada correctamente')

    // Arrancamos el servidor HTTP
    // app.listen(puerto, callback) → el callback se ejecuta cuando
    // el servidor está listo para recibir requests
    app.listen(PORT, () => {
        console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`)
        console.log(`📚 Ambiente: ${process.env.NODE_ENV || 'development'}`)
    })

    } catch (error) {
    // Si algo falla al conectar la DB, logueamos el error y salimos.
    // process.exit(1) → termina el proceso con código de error.
    // En producción, el sistema de deploy detecta el código 1
    // y puede reintentar el arranque automáticamente.
    console.error('❌ Error al conectar la base de datos:', error)
    process.exit(1)
    } 
}

// ============================================================
// MANEJO DE CIERRE GRACEFUL
// Cuando el proceso recibe una señal de cierre (Ctrl+C en dev,
// o el servidor deteniéndose en producción), desconectamos
// Prisma limpiamente antes de salir.
// Sin esto, pueden quedar conexiones abiertas a la DB.
// ============================================================
process.on('SIGINT', async () => {
  // SIGINT = Signal Interrupt = Ctrl+C
    await prisma.$disconnect()
    console.log('\n👋 Servidor detenido. Conexión a DB cerrada.')
  process.exit(0) // 0 = salida exitosa (sin error)
})

process.on('SIGTERM', async () => {
  // SIGTERM = Signal Terminate = lo que manda Hostinger cuando
  // reinicia o detiene el servidor en producción
    await prisma.$disconnect()
    console.log('\n👋 Servidor detenido por SIGTERM.')
    process.exit(0)
})

// Ejecutamos la función principal
main()