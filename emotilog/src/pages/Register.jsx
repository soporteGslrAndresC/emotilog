import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Heart, User, Mail, Lock, Eye, EyeOff } from 'lucide-react'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPass, setShowPass] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    // Limpiar error del campo al escribir
    setErrors(prev => ({ ...prev, [name]: '' }))
    setServerError('')
  }

  function validate() {
    const newErrors = {}
    if (!form.nombre.trim()) newErrors.nombre = 'El nombre es obligatorio'
    if (!form.email.trim()) newErrors.email = 'El correo es obligatorio'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = 'Ingresa un correo válido'
    if (!form.password) newErrors.password = 'La contraseña es obligatoria'
    else if (form.password.length < 8)
      newErrors.password = 'Mínimo 8 caracteres'
    if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = 'Las contraseñas no coinciden'
    return newErrors
  }

  function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    setTimeout(() => {
      const result = register({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      if (result.success) {
        navigate('/dashboard')
      } else {
        setServerError(result.error)
      }
      setLoading(false)
    }, 300)
  }

  function FieldError({ field }) {
    return errors[field] ? (
      <p className="mt-1 text-xs text-danger font-medium">{errors[field]}</p>
    ) : null
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-primary">
            <Heart className="w-8 h-8 fill-primary" />
            EmotiLog
          </Link>
          <p className="mt-2 text-texto/50">Crea tu cuenta y empieza a cuidar tu bienestar 🌟</p>
        </div>

        {/* Form */}
        <div className="bg-card rounded-2xl shadow-md p-8">
          <h2 className="text-xl font-bold text-texto mb-6">Crear cuenta</h2>

          {serverError && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-danger/10 text-danger text-sm font-medium">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nombre */}
            <div>
              <label htmlFor="register-nombre" className="block text-sm font-medium text-texto/70 mb-1.5">
                Nombre completo
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-texto/30" />
                <input
                  id="register-nombre"
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Andrés Campos"
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-background/50 text-texto placeholder:text-texto/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.nombre ? 'border-danger' : 'border-gray-200'}`}
                />
              </div>
              <FieldError field="nombre" />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="register-email" className="block text-sm font-medium text-texto/70 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-texto/30" />
                <input
                  id="register-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="tu@email.com"
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-background/50 text-texto placeholder:text-texto/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.email ? 'border-danger' : 'border-gray-200'}`}
                />
              </div>
              <FieldError field="email" />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="register-password" className="block text-sm font-medium text-texto/70 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-texto/30" />
                <input
                  id="register-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Mínimo 8 caracteres"
                  className={`w-full pl-11 pr-11 py-3 rounded-xl border bg-background/50 text-texto placeholder:text-texto/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.password ? 'border-danger' : 'border-gray-200'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-texto/30 hover:text-texto/60"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <FieldError field="password" />
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="register-confirmPassword" className="block text-sm font-medium text-texto/70 mb-1.5">
                Confirmar contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-texto/30" />
                <input
                  id="register-confirmPassword"
                  type={showPass ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repite tu contraseña"
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-background/50 text-texto placeholder:text-texto/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.confirmPassword ? 'border-danger' : 'border-gray-200'}`}
                />
              </div>
              <FieldError field="confirmPassword" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-texto/50">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
