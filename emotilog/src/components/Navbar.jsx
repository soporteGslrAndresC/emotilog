import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Heart,
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  TrendingUp,
  Target,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/diario', label: 'Diario', icon: BookOpen },
  { to: '/calendario', label: 'Calendario', icon: CalendarDays },
  { to: '/tendencias', label: 'Tendencias', icon: TrendingUp },
  { to: '/habitos', label: 'Hábitos', icon: Target },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const inicial = user?.nombre?.charAt(0)?.toUpperCase() || '?'

  return (
    <>
      <nav className="bg-card shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl text-primary">
              <Heart className="w-7 h-7 fill-primary text-primary" />
              <span>EmotiLog</span>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors
                      ${active ? 'bg-primary/10 text-primary' : 'text-texto/60 hover:text-primary hover:bg-primary/5'}`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                )
              })}
            </div>

            {/* User & logout (desktop) */}
            <div className="hidden md:flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
                {inicial}
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-1 text-sm text-texto/50 hover:text-danger transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Salir
              </button>
            </div>

            {/* Hamburger */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-primary/5 transition-colors"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-6 h-6 text-texto" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-72 bg-card shadow-xl flex flex-col animate-slide-in">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-semibold">
                  {inicial}
                </div>
                <div>
                  <p className="font-semibold text-texto text-sm">{user?.nombre}</p>
                  <p className="text-xs text-texto/50">{user?.email}</p>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-1">
                <X className="w-5 h-5 text-texto/50" />
              </button>
            </div>

            {/* Nav links */}
            <div className="flex-1 p-4 flex flex-col gap-1">
              {NAV_LINKS.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                      ${active ? 'bg-primary/10 text-primary' : 'text-texto/60 hover:text-primary hover:bg-primary/5'}`}
                  >
                    <Icon className="w-5 h-5" />
                    {label}
                  </Link>
                )
              })}
            </div>

            {/* Logout */}
            <div className="p-4 border-t">
              <button
                onClick={() => { logout(); setMobileOpen(false) }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-danger hover:bg-danger/5 transition-colors w-full"
              >
                <LogOut className="w-5 h-5" />
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
