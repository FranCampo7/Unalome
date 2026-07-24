import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import LandingPage      from '../pages/public/LandingPage'
import CoursesPage      from '../pages/public/CoursesPage'
import CourseDetailPage from '../pages/public/CourseDetailPage'
import LoginPage        from '../pages/auth/LoginPage'
import RegisterPage     from '../pages/auth/RegisterPage'
import AlumnoDashboard  from '../pages/alumno/AlumnoDashboard'
import ProgramaPage     from '../pages/alumno/ProgramaPage'
import ModuloPage       from '../pages/alumno/ModuloPage'
import MisEntregas from '../pages/alumno/MisEntregas'
import MisCursos        from '../pages/alumno/MisCursos'
import DocenteDashboard from '../pages/docente/DocenteDashboard'
import EntregasReview   from '../pages/docente/EntregasReview'
import CartPage        from '../pages/public/CartPage'
import CheckoutPage    from '../pages/public/CheckoutPage'
import AdminDashboard   from '../pages/admin/AdminDashboard'
import UsersManager     from '../pages/admin/UsersManager'
import OrdersManager    from '../pages/admin/OrdersManager'
import CoursesManager   from '../pages/admin/CoursesManager'
import ProgramasManager from '../pages/admin/ProgramasManager'
import ProgramaManager  from '../pages/docente/ProgramaManager'
import ChatPage         from '../pages/chat/ChatPage'

const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
    <div className="spinner" />
  </div>
)

const UnauthorizedPage = () => (
  <div style={{ textAlign: 'center', padding: '80px 20px' }}>
    <h2>No tenés permiso para ver esta página</h2>
    <p style={{ color: 'var(--color-text-muted)', marginTop: 8 }}>
      Tu cuenta no tiene el rol necesario para acceder a esta sección.
    </p>
  </div>
)

const NotFoundPage = () => (
  <div style={{ textAlign: 'center', padding: '80px 20px' }}>
    <h2>Página no encontrada</h2>
    <p style={{ color: 'var(--color-text-muted)', marginTop: 8 }}>
      La dirección a la que intentaste acceder no existe.
    </p>
  </div>
)

const ProtectedRoute = ({ children, roles }) => {
  const { usuario, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!usuario) return <Navigate to="/login" replace />
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/unauthorized" replace />
  return children
}

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Navbar />
      <main style={{ minHeight: `calc(100vh - var(--navbar-height) - 200px)` }}>
        <Routes>
          <Route path="/"         element={<LandingPage />} />
          <Route path="/cursos"     element={<CoursesPage />} />
          <Route path="/cursos/:id" element={<CourseDetailPage />} />
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/alumno" element={
            <ProtectedRoute roles={['ALUMNO']}>
              <AlumnoDashboard />
            </ProtectedRoute>
          } />
          <Route path="/alumno/programas/:id" element={
            <ProtectedRoute roles={['ALUMNO']}>
              <ProgramaPage />
            </ProtectedRoute>
          } />
          <Route path="/alumno/modulos/:id" element={
            <ProtectedRoute roles={['ALUMNO']}>
              <ModuloPage />
            </ProtectedRoute>
          } />
          {/* Páginas pendientes — las vamos agregando a medida que las creamos */}
          <Route path="/carrito"  element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/docente/programas/:id" element={
            <ProtectedRoute roles={['DOCENTE', 'ADMIN']}><ProgramaManager /></ProtectedRoute>
          } />
          <Route path="/admin/cursos" element={
            <ProtectedRoute roles={['ADMIN']}><CoursesManager /></ProtectedRoute>
          } />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/chat" element={
            <ProtectedRoute roles={['ALUMNO', 'DOCENTE', 'ADMIN']}><ChatPage /></ProtectedRoute>
          } />
          <Route path="/chat/:userId" element={
            <ProtectedRoute roles={['ALUMNO', 'DOCENTE', 'ADMIN']}><ChatPage /></ProtectedRoute>
          } />
          <Route path="/alumno/entregas" element={
            <ProtectedRoute roles={['ALUMNO']}>
              <MisEntregas />
            </ProtectedRoute>
          } />
          <Route path="/alumno/cursos" element={
            <ProtectedRoute roles={['ALUMNO']}><MisCursos /></ProtectedRoute>
          } />
          <Route path="/docente" element={
            <ProtectedRoute roles={['DOCENTE', 'ADMIN']}><DocenteDashboard /></ProtectedRoute>
          } />
          <Route path="/docente/programas/:id/entregas" element={
            <ProtectedRoute roles={['DOCENTE', 'ADMIN']}><EntregasReview /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/usuarios" element={
            <ProtectedRoute roles={['ADMIN']}><UsersManager /></ProtectedRoute>
          } />
          <Route path="/admin/ordenes" element={
            <ProtectedRoute roles={['ADMIN']}><OrdersManager /></ProtectedRoute>
          } />
          <Route path="/admin/programas" element={
            <ProtectedRoute roles={['ADMIN']}><ProgramasManager /></ProtectedRoute>
          } />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  )
}

export default AppRouter