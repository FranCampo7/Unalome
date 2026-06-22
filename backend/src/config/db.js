// ============================================================
// DB.JS — Instancia global de Prisma
// ============================================================
// Este archivo resuelve un problema concreto:
//
// server.js crea una instancia de PrismaClient para conectar
// la DB al arrancar. Pero los controladores (auth, users,
// programs, etc.) también necesitan hacer queries.
//
// Si cada controlador hiciera:
//   import { PrismaClient } from '@prisma/client'
//   const prisma = new PrismaClient()   ← ❌ nueva instancia = nuevo pool
//
// ...terminaríamos con N instancias abiertas simultáneamente.
//
// La solución: este archivo crea UNA instancia y la exporta.
// Todos los que necesiten Prisma importan desde acá:
//   import prisma from '../config/db.js'  ← ✅ siempre la misma instancia
//
// Node cachea los módulos importados — la primera vez que alguien
// importa db.js, Node ejecuta el código y guarda el resultado.
// Las importaciones siguientes reciben el mismo objeto cacheado.
// Eso garantiza que prisma sea un singleton sin ningún patrón
// especial de diseño — Node lo hace solo.
// ============================================================

import { PrismaClient } from '@prisma/client'

// Creamos la instancia con configuración de logging
// En desarrollo queremos ver las queries SQL que genera Prisma
// En producción solo queremos ver errores
const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development'
    ? ['query', 'info', 'warn', 'error']
    // 'query' → muestra cada SQL que se ejecuta (muy útil para debuggear)
    // 'info'  → mensajes informativos de Prisma
    // 'warn'  → advertencias (queries lentas, deprecaciones)
    // 'error' → errores de DB
    : ['error'],
    // En producción: solo errores, nada más (menos ruido en los logs)
})

export default prisma
// Exportación default → se importa así:
//   import prisma from '../config/db.js'
// y podés llamarlo como quieras al importar (prisma, db, cliente, etc.)
// Por convención usamos siempre "prisma"