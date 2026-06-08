import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEntries } from '../hooks/useEntries'
import { getEmotionById, getFraseDelDia } from '../utils/emotions'
import {
  BookOpen,
  CalendarDays,
  TrendingUp,
  Target,
  Flame,
  Plus,
  ArrowRight,
} from 'lucide-react'

const QUICK_LINKS = [
  { to: '/diario', label: 'Registrar emoción', icon: BookOpen, color: 'bg-primary' },
  { to: '/calendario', label: 'Calendario', icon: CalendarDays, color: 'bg-secondary' },
  { to: '/tendencias', label: 'Tendencias', icon: TrendingUp, color: 'bg-accent' },
  { to: '/habitos', label: 'Hábitos', icon: Target, color: 'bg-warning' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const { getTodayEntry, getStreak, entries } = useEntries()

  const todayEntry = getTodayEntry()
  const streak = getStreak()
  const emotion = todayEntry ? getEmotionById(todayEntry.emocion) : null
  const frase = getFraseDelDia()
  const firstName = user?.nombre?.split(' ')[0] || 'Usuario'

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Saludo */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-texto">
          ¡Hola, {firstName}! 👋
        </h1>
        <p className="text-texto/50 mt-1">{frase}</p>
      </div>

      {/* Estado emocional de hoy */}
      <div className="bg-card rounded-2xl shadow-sm p-6 border border-gray-100">
        {todayEntry ? (
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shrink-0"
              style={{ backgroundColor: `${emotion?.color}25` }}
            >
              {emotion?.emoji}
            </div>
            <div className="flex-1">
              <p className="text-sm text-texto/50">Tu emoción de hoy</p>
              <p className="text-xl font-bold text-texto">{emotion?.label}</p>
              <p className="text-sm text-texto/40 mt-0.5">
                Intensidad: {todayEntry.intensidad}/10
                {todayEntry.nota && ` — "${todayEntry.nota}"`}
              </p>
            </div>
            <Link
              to="/diario"
              className="text-primary hover:text-primary/80 transition-colors"
            >
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl shrink-0">
              📝
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="font-semibold text-texto">¿Cómo te sientes hoy?</p>
              <p className="text-sm text-texto/50">Aún no has registrado tu emoción del día</p>
            </div>
            <Link
              to="/diario"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" />
              Registrar ahora
            </Link>
          </div>
        )}
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card rounded-2xl shadow-sm p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Flame className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold text-texto">{streak}</p>
              <p className="text-xs text-texto/50">Días de racha 🔥</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-2xl shadow-sm p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-texto">{entries.length}</p>
              <p className="text-xs text-texto/50">Registros totales</p>
            </div>
          </div>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div>
        <h2 className="text-lg font-semibold text-texto mb-3">Accesos rápidos</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_LINKS.map(({ to, label, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="bg-card rounded-2xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-shadow flex flex-col items-center gap-2 text-center"
            >
              <div className={`w-12 h-12 rounded-xl ${color} bg-opacity-10 flex items-center justify-center`}>
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <span className="text-sm font-medium text-texto/70">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
