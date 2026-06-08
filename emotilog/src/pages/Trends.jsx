import { useEntries } from '../hooks/useEntries'
import { getEmotionById, EMOTIONS } from '../utils/emotions'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp, BarChart3, Heart } from 'lucide-react'

export default function Trends() {
  const { getLastNDays, entries, getMostFrequentEmotion } = useEntries()

  const last7 = getLastNDays(7)
  const last30 = getLastNDays(30)

  // Datos para la gráfica de línea (últimos 7 días)
  const chartData = last7.map(({ fecha, entry }) => ({
    fecha: fecha.slice(5), // MM-DD
    intensidad: entry ? entry.intensidad : null,
    emocion: entry ? getEmotionById(entry.emocion)?.label : null,
    emoji: entry ? getEmotionById(entry.emocion)?.emoji : null,
  }))

  // Emoción más frecuente
  const mostFrequentId = entries.length > 0 ? getMostFrequentEmotion() : null
  const mostFrequent = mostFrequentId ? getEmotionById(mostFrequentId) : null

  // Promedio de intensidad del mes
  const monthEntries = last30.filter(d => d.entry).map(d => d.entry)
  const avgIntensity = monthEntries.length > 0
    ? (monthEntries.reduce((sum, e) => sum + e.intensidad, 0) / monthEntries.length).toFixed(1)
    : '—'

  // Distribución de emociones
  const emotionCounts = {}
  entries.forEach(e => {
    emotionCounts[e.emocion] = (emotionCounts[e.emocion] || 0) + 1
  })
  const distribution = EMOTIONS.map(em => ({
    ...em,
    count: emotionCounts[em.id] || 0,
  })).sort((a, b) => b.count - a.count)

  // Tooltip personalizado
  function CustomTooltip({ active, payload }) {
    if (active && payload && payload.length && payload[0].payload.intensidad !== null) {
      const data = payload[0].payload
      return (
        <div className="bg-card rounded-xl shadow-lg p-3 border border-gray-100">
          <p className="text-sm font-semibold text-texto">{data.emoji} {data.emocion}</p>
          <p className="text-xs text-texto/50">Intensidad: {data.intensidad}/10</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-texto">Tendencias emocionales 📊</h1>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl shadow-sm p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-texto/50">Emoción más frecuente</p>
              <p className="font-bold text-texto">
                {mostFrequent ? `${mostFrequent.emoji} ${mostFrequent.label}` : 'Sin datos'}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-2xl shadow-sm p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-warning" />
            </div>
            <div>
              <p className="text-xs text-texto/50">Intensidad promedio</p>
              <p className="font-bold text-texto">{avgIntensity}/10</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-2xl shadow-sm p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <p className="text-xs text-texto/50">Registros este mes</p>
              <p className="font-bold text-texto">{monthEntries.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfica de línea - Últimos 7 días */}
      <div className="bg-card rounded-2xl shadow-sm p-5 border border-gray-100">
        <h2 className="text-lg font-semibold text-texto mb-4">Últimos 7 días</h2>
        {entries.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="fecha" tick={{ fontSize: 12, fill: '#2D2D3A80' }} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#2D2D3A80' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="intensidad"
                stroke="#6C63FF"
                strokeWidth={3}
                dot={{ r: 5, fill: '#6C63FF' }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-60 flex items-center justify-center text-texto/40">
            <p>Registra tus emociones para ver tus tendencias 📝</p>
          </div>
        )}
      </div>

      {/* Distribución de emociones */}
      <div className="bg-card rounded-2xl shadow-sm p-5 border border-gray-100">
        <h2 className="text-lg font-semibold text-texto mb-4">Distribución de emociones</h2>
        {entries.length > 0 ? (
          <div className="space-y-3">
            {distribution.filter(d => d.count > 0).map(em => {
              const maxCount = distribution[0].count
              const percentage = maxCount > 0 ? (em.count / maxCount) * 100 : 0
              return (
                <div key={em.id} className="flex items-center gap-3">
                  <span className="text-2xl w-8 text-center">{em.emoji}</span>
                  <span className="text-sm font-medium text-texto w-24">{em.label}</span>
                  <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: em.color,
                        minWidth: '20px',
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-texto/60 w-8 text-right">{em.count}</span>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-texto/40 text-center py-8">Aún no hay datos para mostrar</p>
        )}
      </div>
    </div>
  )
}
