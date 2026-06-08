import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useEntries } from '../hooks/useEntries'
import { getEmotionById } from '../utils/emotions'
import { Plus, Check, Trash2, Flame, Sparkles } from 'lucide-react'

const STORAGE_KEY = 'emotilog_habits'

// Hábitos sugeridos según categoría emocional
const SUGGESTED_HABITS = {
  positiva: ['Escribir 3 cosas por las que estoy agradecido', 'Llamar a un amigo', 'Celebrar un logro pequeño'],
  neutra: ['Meditar 10 minutos', 'Hacer ejercicio 20 minutos', 'Leer un capítulo de un libro'],
  negativa: ['Respirar profundo 5 minutos', 'Salir a caminar', 'Escuchar música relajante', 'Escribir en mi diario'],
}

export default function Habits() {
  const { user } = useAuth()
  const { getTodayEntry } = useEntries()
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState('')
  const [showInput, setShowInput] = useState(false)

  const todayEntry = getTodayEntry()
  const todayEmotion = todayEntry ? getEmotionById(todayEntry.emocion) : null
  const category = todayEmotion?.category || 'neutra'
  const suggestions = SUGGESTED_HABITS[category] || SUGGESTED_HABITS.neutra

  // Cargar hábitos
  useEffect(() => {
    if (!user) return
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const userHabits = all.filter(h => h.userId === user.id)

    // Resetear "completadoHoy" si el último check fue en otro día
    const today = new Date().toISOString().split('T')[0]
    const updated = userHabits.map(h => {
      if (h.lastCompleted !== today) {
        return { ...h, completadoHoy: false }
      }
      return h
    })
    setHabits(updated)
    saveAll(updated)
  }, [user])

  function saveAll(updatedHabits) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const others = all.filter(h => h.userId !== user.id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...others, ...updatedHabits]))
  }

  function addHabit(name) {
    if (!name.trim()) return
    const habit = {
      id: crypto.randomUUID(),
      userId: user.id,
      nombre: name.trim(),
      activo: true,
      completadoHoy: false,
      rachaActual: 0,
      lastCompleted: null,
    }
    const updated = [...habits, habit]
    setHabits(updated)
    saveAll(updated)
    setNewHabit('')
    setShowInput(false)
  }

  function toggleComplete(id) {
    const today = new Date().toISOString().split('T')[0]
    const updated = habits.map(h => {
      if (h.id !== id) return h
      const wasComplete = h.completadoHoy
      return {
        ...h,
        completadoHoy: !wasComplete,
        rachaActual: !wasComplete ? h.rachaActual + 1 : Math.max(0, h.rachaActual - 1),
        lastCompleted: !wasComplete ? today : h.lastCompleted,
      }
    })
    setHabits(updated)
    saveAll(updated)
  }

  function deleteHabit(id) {
    const updated = habits.filter(h => h.id !== id)
    setHabits(updated)
    saveAll(updated)
  }

  // Progreso semanal simulado (basado en racha)
  function getWeeklyProgress(habit) {
    return Math.min(7, habit.rachaActual)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-texto">Mis hábitos 🎯</h1>
        <button
          onClick={() => setShowInput(!showInput)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo hábito
        </button>
      </div>

      {/* Input para nuevo hábito */}
      {showInput && (
        <div className="bg-card rounded-2xl shadow-sm p-4 border border-gray-100 flex gap-2">
          <input
            type="text"
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="Nombre del hábito..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-background/50 text-texto placeholder:text-texto/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
            onKeyDown={(e) => e.key === 'Enter' && addHabit(newHabit)}
            autoFocus
          />
          <button
            onClick={() => addHabit(newHabit)}
            className="px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Agregar
          </button>
        </div>
      )}

      {/* Lista de hábitos */}
      {habits.length > 0 ? (
        <div className="space-y-3">
          {habits.map(habit => {
            const weeklyProgress = getWeeklyProgress(habit)
            return (
              <div key={habit.id} className="bg-card rounded-2xl shadow-sm p-4 border border-gray-100">
                <div className="flex items-center gap-3">
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleComplete(habit.id)}
                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all shrink-0
                      ${habit.completadoHoy
                        ? 'bg-primary border-primary text-white'
                        : 'border-gray-300 hover:border-primary/50'
                      }`}
                  >
                    {habit.completadoHoy && <Check className="w-4 h-4" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm ${habit.completadoHoy ? 'line-through text-texto/40' : 'text-texto'}`}>
                      {habit.nombre}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Flame className="w-3.5 h-3.5 text-accent" />
                      <span className="text-xs text-texto/50">Racha: {habit.rachaActual} días</span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="p-1.5 rounded-lg text-texto/30 hover:text-danger hover:bg-danger/5 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Barra de progreso semanal */}
                <div className="mt-3 flex gap-1">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 h-1.5 rounded-full transition-colors ${i < weeklyProgress ? 'bg-primary' : 'bg-gray-100'}`}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-card rounded-2xl shadow-sm p-8 border border-gray-100 text-center">
          <p className="text-4xl mb-3">🎯</p>
          <p className="font-semibold text-texto">Aún no tienes hábitos</p>
          <p className="text-sm text-texto/50 mt-1">Crea tu primer hábito o prueba una sugerencia</p>
        </div>
      )}

      {/* Hábitos sugeridos */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-warning" />
          <h2 className="text-lg font-semibold text-texto">Sugerencias para ti</h2>
        </div>
        {todayEmotion && (
          <p className="text-sm text-texto/50 mb-3">
            Basado en tu emoción de hoy: {todayEmotion.emoji} {todayEmotion.label}
          </p>
        )}
        <div className="space-y-2">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => addHabit(s)}
              className="w-full text-left px-4 py-3 bg-card rounded-xl border border-dashed border-gray-200 text-sm text-texto/60 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              + {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
