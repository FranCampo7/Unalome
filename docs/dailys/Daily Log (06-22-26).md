## 🎯 Objetivo del día (Qué quiero lograr hoy - máximo 3 cosas importantes)
1.Construir **CartPage** (necesaria para que el botón de CourseDetailPage tenga destino real)
2.Construir **CheckoutPage** (instrucciones de transferencia)
3.Construir **CoursesManager** (admin: CRUD cursos + módulos)

## ✅ Qué logré hoy 
- [x] 1.Construir **CartPage** (necesaria para que el botón de CourseDetailPage tenga destino real)
- [x] 2.Construir **CheckoutPage** (instrucciones de transferencia)
- [x] 3.Construir **CoursesManager** (admin: CRUD cursos + módulos)

## 🐞 Problemas / Bugs encontrados 

  **Bug 1 (módulo no aparece al crear):** `getProgramById` en el service siempre filtra `where: { publicado: true }` — incluso para docentes. Un módulo creado como borrador nunca vuelve en el reload.

**Bug 2 (admin):** No existe ruta `DELETE /programs/:id` en el backend. Además ProgramaManager no distingue rol → el admin ve los botones de edición que no le corresponden.
  
- solución o estado actual -
No Resuelto.
## 🔄 Decisiones tomadas -

- El flujo de compra quedó separado en dos pasos deliberados: CartPage muestra items y navega, CheckoutPage crea las órdenes y muestra el alias — más limpio y extensible.
- El alias de transferencia (`UNALOME.INSTITUTO`) está hardcodeado en CheckoutPage por ahora; cuando el cliente lo confirme se puede mover a una variable de entorno o a un setting de la DB.
## 📌 Próximos pasos para mañana (máximo 5) 
1. Probar el flujo completo end-to-end como alumno (registro → curso → carrito → checkout → orden pendiente)
2. Verificar como admin que la orden aparece en OrdersManager y se puede confirmar
3. Construir **ChatPage** (alumno ↔ docente, el backend ya está completo)
4. Construir **CoachingPage** (pendiente brief del cliente)
5. Probar Nodemailer en producción (el backend ya lo tiene, falta validar que el email llegue real)

## ⛔ Bloqueadores -
 - CoachingPage bloqueada hasta recibir el brief del cliente.
- Cloudinary sin configurar (las imágenes de cursos siguen siendo URL manual por ahora).
## 📝 Notas adicionales / Ideas

Como docente puedo crear modulo pero al crearlo no lo veo en el programa, entiendo que no actualiza. , si puedo eliminarlo y se ve reflejado cuando lo hago.
Como admin no puedo eliminar un programa, y deberia desaparecer la opcion de gestionar modulos ya que de eso se debe encargar el docente.


Estando logeado en el footer hay un apartado llamado "acceso alumnos" que al clickearlo me vuelve a la pagina de logeo. posible bug
"crear cuenta" hace lo mismo. o los quitamos o los cambiamos de logica

Ademas me gustaria que los modulos permitieran ser, un video, con material y una tarea. quizas que en el mismo programa nos permita moverlo a gusto a las distintas categorias.
me gustaria ajustarlo a este modelo

- **Nivel 1**: Programa / Carrera
- **Nivel 2**: Materias / Cursos
- **Nivel 3**: Módulos / Unidades (semanas o temas)
- **Nivel 4**: Elementos (Video, Material, Tarea, Quiz, etc.)

- El alias de transferencia hardcodeado en CheckoutPage hay que confirmarlo con el cliente antes del deploy.
- Considerar mover `ALIAS_TRANSFERENCIA` a `.env` para que el cliente pueda cambiarlo sin tocar código.
- MVP está al ~92% — lo que queda (Chat, Coaching) es funcionalidad deseable, no bloqueante para lanzar.
  
  
  REVISAR
  
  ### **Errores / Problemas de Lógica que Encontré**

#### **1. Duplicación de Modelos (el problema más grave)**

Tienes **dos sistemas de módulos casi idénticos**:

- Module + TipoModulo (para programas)
- CourseModule + TipoCursoModulo (para cursos online)

**Problema**: Mucha lógica duplicada (crear, ordenar, publicar, mostrar). En el futuro vas a tener que mantener dos lugares.

**Solución recomendada**: Un solo modelo ContentItem o Lesson con un campo context ("PROGRAM" o "COURSE").

#### **2. Orden de módulos (débil)**

Actualmente usas orden: Int @default(0). Esto funciona, pero:

- No hay validación al crear (pueden quedar gaps o duplicados).
- Reordenar módulos requiere actualizar muchos registros.

**Mejor práctica** (como en Canvas): Usar un array de IDs en el Program o una tabla de orden intermedia.

#### **3. Acceso y Visibilidad**

- En ProgramaManager.jsx (frontend docente) se puede crear módulos como borrador (publicado: false).
- Pero en el frontend alumno (ProgramaPage y ModuloPage) no vi suficiente lógica de "solo mostrar publicados".
- Riesgo: Alumnos podrían ver borradores si hay un bug.

#### **4. Progreso no es 100% consistente**

En el schema comentaste bien la lógica, pero:

- ¿Qué pasa si un módulo VIDEO tiene publicado: false? ¿Cuenta para el % de progreso?
- No hay "fecha de vencimiento" por módulo/tarea (común en LMS).

#### **5. Problemas menores**

- En CourseDetailPage.jsx: Muestra todos los módulos aunque el alumno no haya comprado (debería bloquearse más fuerte en backend).
- No hay "prerrequisitos" entre módulos (ej: no se puede ver Módulo 3 sin aprobar Módulo 2).
- Las entregas de tareas no tienen fecha límite visible.