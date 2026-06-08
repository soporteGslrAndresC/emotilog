import { useState } from 'react'
import { useEntries } from '../hooks/useEntries'
import { getEmotionById } from '../utils/emotions'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

const DAYS_OF_WEEK = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

export default function Calendar() {
  const { getMonthEntries } = useEntries()
  const today = new Date()

  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selectedEntry, setSelectedEntry] = useState(null)

  const monthEntries = getMonthEntries(year, month)

  // Navegar meses
  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  // Generar días del mes
  function getDaysInMonth() {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()

    // El día de la semana del primer día (0=Dom, ajustar a Lun=0)
    let startDay = firstDay.getDay() - 1
    if (startDay < 0) startDay = 6

    const days = []
    // Días vacíos al inicio
    for (let i = 0; i < startDay; i++) {
      days.push({ day: null })
    }
    // Días del mes
    for (let d = 1; d <= daysInMonth; d++) {
      const fecha = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const entry = monthEntries.find(e => e.fecha === fecha)
      const isToday = fecha === today.toISOString().split('T')[0]
      days.push({ day: d, fecha, entry, isToday })
    }
    return days
  }

  const days = getDaysInMonth()

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-texto mb-6">Calendario emocional 📅</h1>

      {/* Navegación del mes */}
      <div className="bg-card rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl hover:bg-background transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-texto/50" />
          </button>
          <h2 className="text-lg font-bold text-texto">
            {MONTH_NAMES[month]} {year}
          </h2>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl hover:bg-background transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-texto/50" />
          </button>
        </div>

        {/* Encabezados de días */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAYS_OF_WEEK.map(d => (
            <div key={d} className="text-center text-xs font-medium text-texto/40 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Celdas del calendario */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((item, i) => {
            if (!item.day) {
              return <div key={`empty-${i}`} className="aspect-square" />
            }

            const emotion = item.entry ? getEmotionById(item.entry.emocion) : null

            return (
              <button
                key={item.fecha}
                onClick={() => item.entry && setSelectedEntry(item.entry)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-0.5 text-sm transition-all
                  ${item.entry ? 'cursor-pointer hover:scale-105' : 'cursor-default'}
                  ${item.isToday ? 'ring-2 ring-primary' : ''}`}
                style={{
                  backgroundColor: emotion ? `${emotion.color}20` : '#F3F4F6',
                }}
              >
                <span className={`text-xs ${item.isToday ? 'font-bold text-primary' : 'text-texto/60'}`}>
                  {item.day}
                </span>
                {emotion && <span className="text-lg leading-none">{emotion.emoji}</span>}
              </button>
            )
          })}
        </div>
      </div>

      {/* Leyenda */}
      <div className="mt-4 flex items-center gap-4 justify-center text-xs text-texto/50">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-gray-200 inline-block"></span> Sin registro
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-primary/30 ring-2 ring-primary inline-block"></span> Hoy
        </span>
      </div>

      {/* Modal de detalle */}
      {selectedEntry && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-card rounded-2xl shadow-xl p-6 max-w-sm w-full relative">
            <button
              onClick={() => setSelectedEntry(null)}
              className="absolute top-3 right-3 p-1 rounded-lg hover:bg-background"
            >
              <X className="w-5 h-5 text-texto/40" />
            </button>

            {(() => {
              const emotion = getEmotionById(selectedEntry.emocion)
              return (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                      style={{ backgroundColor: `${emotion?.color}25` }}
                    >
                      {emotion?.emoji}
                    </div>
                    <div>
                      <h3 className="font-bold text-texto text-lg">{emotion?.label}</h3>
                      <p className="text-sm text-texto/50">{selectedEntry.fecha}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-texto/50">Intensidad:</span>
                      <span className="text-sm font-semibold text-texto">{selectedEntry.intensidad}/10</span>
                    </div>
                    {selectedEntry.nota && (
                      <div className="p-3 rounded-xl bg-background">
                        <p className="text-sm text-texto/70">{selectedEntry.nota}</p>
                      </div>
                    )}
                    {selectedEntry.etiquetas?.length > 0 && (
                      <div className="flex gap-1.5 flex-wrap">
                        {selectedEntry.etiquetas.map(tag => (
                          <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-medium">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
