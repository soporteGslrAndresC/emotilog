import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restaurar sesión al cargar la app
  useEffect(() => {
    const session = localStorage.getItem('emotilog_session')
    if (session) {
      try {
        const parsed = JSON.parse(session)
        setUser(parsed)
      } catch {
        localStorage.removeItem('emotilog_session')
      }
    }
    setLoading(false)
  }, [])

  // Registrar nuevo usuario
  function register({ nombre, email, password }) {
    const users = JSON.parse(localStorage.getItem('emotilog_users') || '[]')

    // Verificar si el email ya existe
    if (users.find(u => u.email === email)) {
      return { success: false, error: 'Este correo ya está registrado' }
    }

    const newUser = {
      id: crypto.randomUUID(),
      nombre,
      email,
      passwordHash: btoa(password), // simulación de hash
      createdAt: Date.now(),
    }

    users.push(newUser)
    localStorage.setItem('emotilog_users', JSON.stringify(users))

    // Iniciar sesión automáticamente
    const sessionUser = { id: newUser.id, nombre: newUser.nombre, email: newUser.email }
    localStorage.setItem('emotilog_session', JSON.stringify(sessionUser))
    setUser(sessionUser)

    return { success: true }
  }

  // Iniciar sesión
  function login({ email, password }) {
    const users = JSON.parse(localStorage.getItem('emotilog_users') || '[]')
    const found = users.find(u => u.email === email && u.passwordHash === btoa(password))

    if (!found) {
      return { success: false, error: 'Usuario o contraseña incorrectos' }
    }

    const sessionUser = { id: found.id, nombre: found.nombre, email: found.email }
    localStorage.setItem('emotilog_session', JSON.stringify(sessionUser))
    setUser(sessionUser)

    return { success: true }
  }

  // Cerrar sesión
  function logout() {
    localStorage.removeItem('emotilog_session')
    setUser(null)
  }

  const isAuthenticated = !!user

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider')
  }
  return context
}
