import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import DiaryEntry from './pages/DiaryEntry'
import Calendar from './pages/Calendar'
import Trends from './pages/Trends'
import Habits from './pages/Habits'

// Layout con Navbar para rutas protegidas
function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>{children}</main>
    </div>
  )
}

// Redirigir si ya está autenticado
function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return children
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Rutas protegidas */}
      <Route path="/dashboard" element={
        <ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>
      } />
      <Route path="/diario" element={
        <ProtectedRoute><AppLayout><DiaryEntry /></AppLayout></ProtectedRoute>
      } />
      <Route path="/calendario" element={
        <ProtectedRoute><AppLayout><Calendar /></AppLayout></ProtectedRoute>
      } />
      <Route path="/tendencias" element={
        <ProtectedRoute><AppLayout><Trends /></AppLayout></ProtectedRoute>
      } />
      <Route path="/habitos" element={
        <ProtectedRoute><AppLayout><Habits /></AppLayout></ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
