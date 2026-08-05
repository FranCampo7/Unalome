// ============================================================
// API TEST — Pruebas funcionales de Unalome
// ============================================================
// Ejecuta tests contra el backend en ejecución.
// Usa fetch nativo de Node 18+ (sin dependencias externas).
//
// USO:
//   1. Asegurate que el backend esté corriendo (npm run dev)
//   2. Ejecutá el seed: node tests/seed-full.js
//   3. node tests/api-test.mjs
//
// Para probar en otro host/puerto:
//   BASE_URL=http://localhost:3001 node tests/api-test.mjs
// ============================================================

const BASE_URL = process.env.BASE_URL || 'http://localhost:3001'
const API      = path => `${BASE_URL}${path}`

let passed = 0
let failed = 0
let tokens = {} // { admin, docente1, docente2, alumno1, alumno2 }

// ── HELPERS ──

async function req(method, url, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...opts.headers }
  const res = await fetch(API(url), {
    method,
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
  let data
  try { data = await res.json() } catch { data = null }
  return { status: res.status, ok: res.ok, data, headers: res.headers }
}

async function authReq(method, url, token, opts = {}) {
  return req(method, url, { ...opts, headers: { ...opts.headers, Authorization: `Bearer ${token}` } })
}

function test(name, fn) {
  return async () => {
    try {
      await fn()
      passed++
      console.log(`  ✅ ${name}`)
    } catch (err) {
      failed++
      console.log(`  ❌ ${name}: ${err.message}`)
    }
  }
}

function assert(cond, msg) { if (!cond) throw new Error(msg) }
function assertEq(a, b, msg) { if (a !== b) throw new Error(`${msg}: esperado "${b}", recibido "${a}"`) }
function assertOk(res, msg) { assert(res.ok, `${msg} (${res.status}): ${JSON.stringify(res.data)}`) }
function assertStatus(res, code, msg) { assertEq(res.status, code, `${msg} (status)`) }

// ── SUITE: Auth ──

const suiteAuth = async () => {
  console.log('\n═══ 1. AUTH ═══\n')

  // 1.1 Health
  await test('GET /api/health → 200', async () => {
    const r = await req('GET', '/api/health')
    assertStatus(r, 200, 'health')
    assertEq(r.data.status, 'ok', 'health.status')
  })()

  // 1.2 Register
  await test('POST /api/auth/register → 201', async () => {
    const r = await req('POST', '/api/auth/register', {
      body: { nombre: 'Test', apellido: 'User', email: `test_${Date.now()}@test.com`, password: 'TestPass1' }
    })
    assertStatus(r, 201, 'register')
    assert(r.data.token, 'register: token ausente')
    assert(r.data.usuario, 'register: usuario ausente')
    assertEq(r.data.usuario.rol, 'ALUMNO', 'register: rol no es ALUMNO')
  })()

  // 1.3 Register duplicate
  await test('POST /api/auth/register (duplicado) → 409', async () => {
    const r = await req('POST', '/api/auth/register', {
      body: { nombre: 'Admin', apellido: 'Unalome', email: 'admin@unalome.com', password: 'Admin1234' }
    })
    assertStatus(r, 409, 'register duplicado')
  })()

  // 1.4 Login admin
  await test('POST /api/auth/login (admin) → 200', async () => {
    const r = await req('POST', '/api/auth/login', { body: { email: 'admin@unalome.com', password: 'Admin1234' } })
    assertStatus(r, 200, 'login admin')
    assert(r.data.token, 'login: token ausente')
    assertEq(r.data.usuario.rol, 'ADMIN', 'login: rol incorrecto')
    tokens.admin = r.data.token
  })()

  // 1.5 Login docente1
  await test('POST /api/auth/login (docente1) → 200', async () => {
    const r = await req('POST', '/api/auth/login', { body: { email: 'docente1@unalome.com', password: 'Docente1234' } })
    assertStatus(r, 200, 'login docente1')
    tokens.docente1 = r.data.token
  })()

  // 1.6 Login docente2
  await test('POST /api/auth/login (docente2) → 200', async () => {
    const r = await req('POST', '/api/auth/login', { body: { email: 'docente2@unalome.com', password: 'Docente1234' } })
    assertStatus(r, 200, 'login docente2')
    tokens.docente2 = r.data.token
  })()

  // 1.7 Login alumno1
  await test('POST /api/auth/login (alumno1) → 200', async () => {
    const r = await req('POST', '/api/auth/login', { body: { email: 'alumno1@unalome.com', password: 'Alumno1234' } })
    assertStatus(r, 200, 'login alumno1')
    tokens.alumno1 = r.data.token
  })()

  // 1.8 Login alumno2
  await test('POST /api/auth/login (alumno2) → 200', async () => {
    const r = await req('POST', '/api/auth/login', { body: { email: 'alumno2@unalome.com', password: 'Alumno1234' } })
    assertStatus(r, 200, 'login alumno2')
    tokens.alumno2 = r.data.token
  })()

  // 1.9 Login wrong password
  await test('POST /api/auth/login (mal password) → 401', async () => {
    const r = await req('POST', '/api/auth/login', { body: { email: 'admin@unalome.com', password: 'wrong' } })
    assertStatus(r, 401, 'login wrong password')
    // Verificar que el mensaje es string, no objeto (bug 25)
    const msg = r.data?.error
    assert(typeof msg === 'string', `login error no es string: ${JSON.stringify(msg)}`)
  })()

  // 1.10 Login inactive user
  await test('POST /api/auth/login (inactivo) → 403', async () => {
    const r = await req('POST', '/api/auth/login', { body: { email: 'alumno_inactivo@unalome.com', password: 'Alumno1234' } })
    assertStatus(r, 403, 'login inactivo')
  })()

  // 1.11 GET /api/auth/me
  await test('GET /api/auth/me → 200', async () => {
    const r = await authReq('GET', '/api/auth/me', tokens.admin)
    assertStatus(r, 200, 'auth/me')
    assertEq(r.data.usuario.email, 'admin@unalome.com', 'auth/me email')
  })()

  // 1.12 GET /api/auth/me sin token
  await test('GET /api/auth/me (sin token) → 401', async () => {
    const r = await req('GET', '/api/auth/me')
    assertStatus(r, 401, 'auth/me sin token')
  })()
}

// ── SUITE: Public (Courses) ──

const suitePublic = async () => {
  console.log('\n═══ 2. PÚBLICO (cursos) ═══\n')

  // 2.1 GET /api/courses sin token
  await test('GET /api/courses (sin token) → 200', async () => {
    const r = await req('GET', '/api/courses')
    assertStatus(r, 200, 'courses sin token')
    assert(Array.isArray(r.data.cursos), 'courses: cursos no es array')
    // Solo cursos publicados
    const noPublicados = r.data.cursos.filter(c => !c.publicado)
    assertEq(noPublicados.length, 0, `courses: filtró ${noPublicados.length} no publicados`)
  })()

  // 2.2 GET /api/courses con token admin
  await test('GET /api/courses (admin) → 200 + borradores', async () => {
    const r = await authReq('GET', '/api/courses', tokens.admin)
    assertStatus(r, 200, 'courses admin')
    const borradores = r.data.cursos.filter(c => !c.publicado)
    assert(borradores.length > 0, 'courses admin: debería ver borradores')
  })()

  // 2.3 GET /api/courses/:id sin token
  await test('GET /api/courses/:id (sin token) → 200', async () => {
    const r = await req('GET', '/api/courses/1')
    assertStatus(r, 200, 'course detail sin token')
    assertEq(r.data.curso.id, 1, 'course detail id')
  })()

  // 2.4 GET /api/courses/:id (no existe)
  await test('GET /api/courses/:id (no existe) → 404', async () => {
    const r = await req('GET', '/api/courses/99999')
    assertStatus(r, 404, 'course detail 404')
  })()
}

// ── SUITE: Programs & Modules ──

const suitePrograms = async () => {
  console.log('\n═══ 3. PROGRAMAS Y MÓDULOS ═══\n')

  // 3.1 GET /api/programs (admin)
  await test('GET /api/programs (admin) → 200', async () => {
    const r = await authReq('GET', '/api/programs', tokens.admin)
    assertStatus(r, 200, 'programs admin')
    assert(Array.isArray(r.data.programas), 'programs: no es array')
    // Admin ve programas activos e inactivos
    assert(r.data.programas.length >= 3, `programs admin: espera >=3, tiene ${r.data.programas.length}`)
  })()

  // 3.2 GET /api/programs (alumno) — solo sus programas
  await test('GET /api/programs (alumno1) → 200 + solo inscriptos', async () => {
    const r = await authReq('GET', '/api/programs', tokens.alumno1)
    assertStatus(r, 200, 'programs alumno1')
    // alumno1 está en prog1 y prog2
    assert(r.data.programas.length >= 2, `alumno1: espera >=2 programas, tiene ${r.data.programas.length}`)
    // No debería ver prog3 (no está inscripto)
    const prog3 = r.data.programas.find(p => p.id === 3)
    assert(!prog3, 'alumno1 no debería ver prog3')
  })()

  // 3.3 GET /api/programs (docente) — solo sus programas
  await test('GET /api/programs (docente1) → 200 + solo propios', async () => {
    const r = await authReq('GET', '/api/programs', tokens.docente1)
    assertStatus(r, 200, 'programs docente1')
    const ajenos = r.data.programas.filter(p => p.docenteId !== r.data.programas[0]?.docenteId)
    // docente1 tiene prog1, prog2, prog4 — docente2 tiene prog3
    assert(ajenos.length === 0, 'docente1 ve programas ajenos')
  })()

  // 3.4 GET /api/programs/:id (alumno, programa propio) → 200
  await test('GET /api/programs/:id (alumno1, propio) → 200', async () => {
    const r = await authReq('GET', '/api/programs/1', tokens.alumno1)
    assertStatus(r, 200, 'program detail alumno')
    assertEq(r.data.programa.id, 1, 'program detail id')
  })()

  // 3.5 GET /api/programs/:id (alumno, programa ajeno) → 403
  await test('GET /api/programs/:id (alumno1, ajeno) → 403', async () => {
    const r = await authReq('GET', '/api/programs/3', tokens.alumno1)
    assertStatus(r, 403, 'program detail alumno ajeno')
  })()

  // 3.6 GET /api/programs/:id (inactivo) → 404
  await test('GET /api/programs/:id (inactivo) → 404', async () => {
    const r = await authReq('GET', '/api/programs/4', tokens.admin)
    assertStatus(r, 404, 'program inactivo')
  })()

  // 3.7 GET /api/programs/:id/modules (sin token) → 200 (solo publicados)
  await test('GET /api/programs/1/modules (sin token) → 200', async () => {
    const r = await req('GET', '/api/programs/1/modules')
    assertStatus(r, 200, 'modules sin token')
    const noPublicados = r.data.filter(m => !m.publicado)
    assertEq(noPublicados.length, 0, `modules sin token: filtró ${noPublicados.length} no publicados`)
  })()

  // 3.8 GET /api/modules/:id (sin token) → 200
  await test('GET /api/modules/1 (sin token) → 200', async () => {
    const r = await req('GET', '/api/modules/1')
    assertStatus(r, 200, 'module detail sin token')
  })()

  // 3.9 POST /api/programs (docente) → 201
  await test('POST /api/programs (docente) → 201', async () => {
    const r = await authReq('POST', '/api/programs', tokens.docente1, {
      body: { nombre: 'Programa Test', descripcion: 'Creado en test' }
    })
    assertStatus(r, 201, 'create program docente')
    // Limpiar
    await authReq('DELETE', `/api/programs/${r.data.programa.id}`, tokens.admin)
  })()

  // 3.10 DELETE /api/programs (admin) — con alumnos → soft delete
  await test('DELETE /api/programs/1 (admin, con alumnos) → 200 (soft)', async () => {
    const r = await authReq('DELETE', '/api/programs/1', tokens.admin)
    assertStatus(r, 200, 'delete program con alumnos')
    assertEq(r.data.mensaje, 'Programa desactivado.', 'debería ser soft delete')
    // Reactivar para tests siguientes
    await authReq('PUT', '/api/programs/1', tokens.admin, { body: { activo: true } })
  })()

  // 3.11 POST /api/programs/1/modules (docente) → 201
  await test('POST /api/programs/1/modules (docente) → 201', async () => {
    const r = await authReq('POST', '/api/programs/1/modules', tokens.docente1, {
      body: { titulo: 'Módulo Test', tipo: 'INFORMACION', contenido: 'Test content' }
    })
    assertStatus(r, 201, 'create module')
    // Limpiar
    await authReq('DELETE', `/api/modules/${r.data.modulo.id}`, tokens.docente1)
  })()

  // 3.12 POST /api/modules/:id/viewed (alumno) → 200
  await test('POST /api/modules/1/viewed (alumno1) → 200', async () => {
    const r = await authReq('POST', '/api/modules/1/viewed', tokens.alumno1)
    assertStatus(r, 200, 'mark viewed')
  })()

  // 3.13 POST /api/modules/:id/viewed (docente) → 403
  await test('POST /api/modules/1/viewed (docente) → 403', async () => {
    const r = await authReq('POST', '/api/modules/1/viewed', tokens.docente1)
    assertStatus(r, 403, 'mark viewed docente')
  })()

  // 3.14 GET /api/programs/1/modules/progress → 200
  await test('GET /api/programs/1/modules/progress (alumno1) → 200', async () => {
    const r = await authReq('GET', '/api/programs/1/modules/progress', tokens.alumno1)
    assertStatus(r, 200, 'progress')
  })()
}

// ── SUITE: Subjects ──

const suiteSubjects = async () => {
  console.log('\n═══ 4. MATERIAS ═══\n')

  // 4.1 GET /api/programs/1/subjects → 200
  await test('GET /api/programs/1/subjects → 200', async () => {
    const r = await authReq('GET', '/api/programs/1/subjects', tokens.alumno1)
    assertStatus(r, 200, 'subjects list')
    assert(Array.isArray(r.data.materias), 'subjects: no es array')
  })()

  // 4.2 POST /api/programs/1/subjects (docente) → 201
  await test('POST /api/programs/1/subjects (docente1) → 201', async () => {
    const r = await authReq('POST', '/api/programs/1/subjects', tokens.docente1, {
      body: { nombre: 'Materia Test', descripcion: 'Creada en test' }
    })
    assertStatus(r, 201, 'create subject')
    // Limpiar
    await authReq('DELETE', `/api/subjects/${r.data.subject.id}`, tokens.docente1)
  })()

  // 4.3 POST /api/subjects/:id/modules (asignar módulo) → 200
  await test('POST /api/subjects/1/modules (docente1) → 200', async () => {
    // Crear módulo sin materia
    const mod = await authReq('POST', '/api/programs/1/modules', tokens.docente1, {
      body: { titulo: 'Mod para materia', tipo: 'INFORMACION', contenido: 'Test' }
    })
    const moduleId = mod.data.modulo.id
    const r = await authReq('POST', '/api/subjects/1/modules', tokens.docente1, {
      body: { moduleId }
    })
    assertStatus(r, 200, 'assign module to subject')
    // Limpiar
    await authReq('POST', '/api/subjects/1/modules', tokens.docente1, { body: { moduleId: null } })
    await authReq('DELETE', `/api/modules/${moduleId}`, tokens.docente1)
  })()
}

// ── SUITE: Submissions ──

const suiteSubmissions = async () => {
  console.log('\n═══ 5. SUBMISSIONS ═══\n')

  // 5.1 GET /api/submissions/mine (alumno1) → 200
  await test('GET /api/submissions/mine (alumno1) → 200', async () => {
    const r = await authReq('GET', '/api/submissions/mine', tokens.alumno1)
    assertStatus(r, 200, 'submissions mine')
    assert(Array.isArray(r.data.submissions), 'submissions: no es array')
  })()

  // 5.2 PUT /api/submissions/:id/review (docente) → 200
  await test('PUT /api/submissions/1/review (docente1) → 200', async () => {
    const r = await authReq('PUT', '/api/submissions/1/review', tokens.docente1, {
      body: { estado: 'APROBADO', calificacion: 10, feedback: 'Excelente trabajo' }
    })
    assertStatus(r, 200, 'review submission')
    assertEq(r.data.submission.estado, 'APROBADO', 'review estado')
    assertEq(r.data.submission.calificacion, 10, 'review calificacion')
  })()

  // 5.3 GET /api/submissions/program/1/pending (docente) → 200
  await test('GET /api/submissions/program/1/pending (docente1) → 200', async () => {
    const r = await authReq('GET', '/api/submissions/program/1/pending', tokens.docente1)
    assertStatus(r, 200, 'pending submissions')
  })()
}

// ── SUITE: Orders ──

const suiteOrders = async () => {
  console.log('\n═══ 6. ÓRDENES ═══\n')

  // 6.1 POST /api/orders (alumno) → 201
  await test('POST /api/orders (alumno1) → 201', async () => {
    const r = await authReq('POST', '/api/orders', tokens.alumno1, { body: { courseId: 2 } })
    assertStatus(r, 201, 'create order')
  })()

  // 6.2 POST /api/orders (duplicado) → debería devolver pendiente existente
  await test('POST /api/orders (ya existe) → 201 (existente)', async () => {
    const r = await authReq('POST', '/api/orders', tokens.alumno1, { body: { courseId: 2 } })
    assertStatus(r, 201, 'create order duplicado')
  })()

  // 6.3 GET /api/orders/mine (alumno) → 200
  await test('GET /api/orders/mine (alumno1) → 200', async () => {
    const r = await authReq('GET', '/api/orders/mine', tokens.alumno1)
    assertStatus(r, 200, 'orders mine')
    assert(Array.isArray(r.data.orders), 'orders: no es array')
  })()

  // 6.4 PUT /api/orders/:id/confirm (admin) → 200
  await test('PUT /api/orders/:id/confirm (admin) → 200', async () => {
    // Buscar una orden PENDIENTE
    const orders = await authReq('GET', '/api/orders?estado=PENDIENTE', tokens.admin)
    if (orders.data.orders.length > 0) {
      const orderId = orders.data.orders[0].id
      const r = await authReq('PUT', `/api/orders/${orderId}/confirm`, tokens.admin, {
        body: { comprobante: 'test.jpg', alias: 'TEST.ALIAS' }
      })
      assertStatus(r, 200, 'confirm order')
    }
  })()

  // 6.5 PUT /api/orders/:id/confirm (ya confirmado) → 409
  await test('PUT /api/orders/:id/confirm (ya confirmado) → 409', async () => {
    const orders = await authReq('GET', '/api/orders?estado=CONFIRMADO', tokens.admin)
    if (orders.data.orders.length > 0) {
      const orderId = orders.data.orders[0].id
      const r = await authReq('PUT', `/api/orders/${orderId}/confirm`, tokens.admin, {
        body: { comprobante: 'test.jpg', alias: 'TEST.ALIAS' }
      })
      assertStatus(r, 409, 'confirm duplicado')
    }
  })()

  // 6.6 PUT /api/orders/:id/cancel (dueño) → 200
  await test('PUT /api/orders/:id/cancel (dueño) → 200', async () => {
    const orders = await authReq('GET', '/api/orders/mine', tokens.alumno1)
    const pendiente = orders.data.orders.find(o => o.estado === 'PENDIENTE')
    if (pendiente) {
      const r = await authReq('PUT', `/api/orders/${pendiente.id}/cancel`, tokens.alumno1)
      assertStatus(r, 200, 'cancel order')
    }
  })()
}

// ── SUITE: Chat ──

const suiteChat = async () => {
  console.log('\n═══ 7. CHAT ═══\n')

  // 7.1 GET /api/chat → 200
  await test('GET /api/chat (alumno1) → 200', async () => {
    const r = await authReq('GET', '/api/chat', tokens.alumno1)
    assertStatus(r, 200, 'chat list')
    assert(Array.isArray(r.data.chats), 'chats: no es array')
  })()

  // 7.2 POST /api/chat/:id/messages → 200
  await test('POST /api/chat/1/messages (alumno1) → 200', async () => {
    const r = await authReq('POST', '/api/chat/1/messages', tokens.alumno1, {
      body: { contenido: 'Mensaje de test', receiverId: 2 }
    })
    assertStatus(r, 200, 'send message')
  })()
}

// ── SUITE: Admin ──

const suiteAdmin = async () => {
  console.log('\n═══ 8. ADMIN ═══\n')

  // 8.1 GET /api/users → 200
  await test('GET /api/users (admin) → 200', async () => {
    const r = await authReq('GET', '/api/users', tokens.admin)
    assertStatus(r, 200, 'users list')
    assert(Array.isArray(r.data.users), 'users: no es array')
  })()

  // 8.2 POST /api/users (admin) → 201
  await test('POST /api/users (admin) → 201', async () => {
    const r = await authReq('POST', '/api/users', tokens.admin, {
      body: { nombre: 'Nuevo', apellido: 'User', email: `new_${Date.now()}@test.com`, password: 'Pass1234', rol: 'ALUMNO' }
    })
    assertStatus(r, 201, 'create user')
  })()

  // 8.3 PUT /api/users/:id (admin) → 200
  await test('PUT /api/users/:id (admin) → 200', async () => {
    const users = await authReq('GET', '/api/users', tokens.admin)
    const target = users.data.users.find(u => u.email === 'alumno1@unalome.com')
    if (target) {
      const r = await authReq('PUT', `/api/users/${target.id}`, tokens.admin, { body: { nombre: 'Juan Editado' } })
      assertStatus(r, 200, 'update user')
    }
  })()

  // 8.4 DELETE /api/users/:id (admin, desactivar) → 200
  await test('DELETE /api/users/:id (admin) → 200', async () => {
    const users = await authReq('GET', '/api/users', tokens.admin)
    const target = users.data.users.find(u => u.email === 'alumno2@unalome.com')
    if (target) {
      const r = await authReq('DELETE', `/api/users/${target.id}`, tokens.admin)
      assertStatus(r, 200, 'deactivate user')
      // Reactivar
      await authReq('PUT', `/api/users/${target.id}`, tokens.admin, { body: { activo: true } })
    }
  })()

  // 8.5 POST /api/users/:id/enroll (admin) → 200
  await test('POST /api/users/:id/enroll (admin) → 200', async () => {
    const users = await authReq('GET', '/api/users', tokens.admin)
    const alumno = users.data.users.find(u => u.email === 'alumno2@unalome.com')
    if (alumno) {
      const r = await authReq('POST', `/api/users/${alumno.id}/enroll`, tokens.admin, { body: { programId: 1 } })
      assertStatus(r, 200, 'enroll alumno')
    }
  })()

  // 8.6 POST /api/users/:id/enroll (duplicado) → 409
  await test('POST /api/users/:id/enroll (duplicado) → 409', async () => {
    const users = await authReq('GET', '/api/users', tokens.admin)
    const alumno = users.data.users.find(u => u.email === 'alumno1@unalome.com')
    if (alumno) {
      const r = await authReq('POST', `/api/users/${alumno.id}/enroll`, tokens.admin, { body: { programId: 1 } })
      assertStatus(r, 409, 'enroll duplicado')
    }
  })()

  // 8.7 GET /api/certificates → 200
  await test('GET /api/certificates (admin) → 200', async () => {
    const r = await authReq('GET', '/api/certificates', tokens.admin)
    assertStatus(r, 200, 'certificates')
    assert(Array.isArray(r.data.certs), 'certificates: no es array')
  })()

  // 8.8 GET /api/certificates?estado=INVALID → 400 (bug 24)
  await test('GET /api/certificates?estado=INVALID → 400', async () => {
    const r = await authReq('GET', '/api/certificates?estado=INVALID', tokens.admin)
    assertStatus(r, 400, 'certificates filter invalid')
  })()
}

// ── SUITE: Courses Manager (admin) ──

const suiteCoursesManager = async () => {
  console.log('\n═══ 9. GESTIÓN DE CURSOS (ADMIN) ═══\n')

  // 9.1 POST /api/courses (admin) → 201
  await test('POST /api/courses (admin) → 201', async () => {
    const r = await authReq('POST', '/api/courses', tokens.admin, {
      body: { titulo: 'Curso Test', descripcion: 'Desc', precio: 1000 }
    })
    assertStatus(r, 201, 'create course')
  })()

  // 9.2 POST /api/courses/1/modules (admin) → 201
  await test('POST /api/courses/1/modules (admin) → 201', async () => {
    const r = await authReq('POST', '/api/courses/1/modules', tokens.admin, {
      body: { titulo: 'Módulo Curso Test', tipo: 'VIDEO', videoUrl: 'https://www.youtube.com/embed/test' }
    })
    assertStatus(r, 201, 'create course module')
  })()

  // 9.3 PUT /api/courses/1/modules/:id (admin) → 200
  await test('PUT /api/courses/1/modules/1 (admin) → 200', async () => {
    const r = await authReq('PUT', '/api/courses/1/modules/1', tokens.admin, {
      body: { titulo: 'Editado', publicado: true }
    })
    assertStatus(r, 200, 'update course module')
  })()
}

// ── SUITE: Security ──

const suiteSecurity = async () => {
  console.log('\n═══ 10. SEGURIDAD ═══\n')

  // 10.1 Sin token en ruta protegida
  await test('GET /api/users (sin token) → 401', async () => {
    const r = await req('GET', '/api/users')
    assertStatus(r, 401, 'users sin token')
  })()

  // 10.2 Token inválido
  await test('GET /api/users (token inválido) → 401', async () => {
    const r = await authReq('GET', '/api/users', 'token-falso')
    assertStatus(r, 401, 'users token invalido')
  })()

  // 10.3 ALUMNO accediendo a ruta de admin
  await test('GET /api/users (alumno) → 403', async () => {
    const r = await authReq('GET', '/api/users', tokens.alumno1)
    assertStatus(r, 403, 'users alumno')
  })()

  // 10.4 DOCENTE accediendo a ruta solo admin
  await test('POST /api/courses (docente) → 403', async () => {
    const r = await authReq('POST', '/api/courses', tokens.docente1, {
      body: { titulo: 'Test', descripcion: 'Test', precio: 100 }
    })
    assertStatus(r, 403, 'create course docente')
  })()

  // 10.5 Alumno viendo programa ajeno
  await test('GET /api/programs/3 (alumno1, ajeno) → 403', async () => {
    const r = await authReq('GET', '/api/programs/3', tokens.alumno1)
    assertStatus(r, 403, 'program ajeno')
  })()

  // 10.6 Docente editando programa ajeno
  await test('PUT /api/programs/3 (docente1, ajeno) → 403', async () => {
    const r = await authReq('PUT', '/api/programs/3', tokens.docente1, { body: { nombre: 'Editado' } })
    assertStatus(r, 403, 'edit program ajeno')
  })()
}

// ── RUNNER ──

async function run() {
  console.log(`\n🧪 API Tests — ${BASE_URL}\n`)

  await suiteAuth()
  await suitePublic()
  await suitePrograms()
  await suiteSubjects()
  await suiteSubmissions()
  await suiteOrders()
  await suiteChat()
  await suiteAdmin()
  await suiteCoursesManager()
  await suiteSecurity()

  console.log(`\n═══════════════════════════════════════`)
  console.log(`  ✅ Pasaron: ${passed}`)
  console.log(`  ❌ Fallaron: ${failed}`)
  console.log(`  📊 Total: ${passed + failed}`)
  console.log(`═══════════════════════════════════════\n`)

  process.exit(failed > 0 ? 1 : 0)
}

run().catch(err => {
  console.error('Error fatal:', err)
  process.exit(1)
})
