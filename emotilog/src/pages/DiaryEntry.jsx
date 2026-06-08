import { useState, useEffect } from 'react'
import { useEntries } from '../hooks/useEntries'
import { CONTEXT_TAGS, getEmotionById } from '../utils/emotions'
import EmotionWheel from '../components/EmotionWheel'
import { Save, CheckCircle, Edit3 } from 'lucide-react'

export default function DiaryEntry() {
  const { getTodayEntry, addEntry, updateEntry } = useEntries()

  const [mode, setMode] = useState('loading') // loading | view | form
  const [existingEntry, setExistingEntry] = useState(null)

  const [emocion, setEmocion] = useState('')
  const [intensidad, setIntensidad] = useState(5)
  const [nota, setNota] = useState('')
  const [etiquetas, setEtiquetas] = useState([])
  const [saved, setSaved] = useState(false)

  // Verificar si ya hay registro de hoy
  useEffect(() => {
    const today = getTodayEntry()
    if (today) {
      setExistingEntry(today)
      setMode('view')
    } else {
      setMode('form')
    }
  }, [])

  // Cargar datos de entrada existente para edición
  function startEdit() {
    if (existingEntry) {
      setEmocion(existingEntry.emocion)
      setIntensidad(existingEntry.intensidad)
      setNota(existingEntry.nota || '')
      setEtiquetas(existingEntry.etiquetas || [])
    }
    setMode('form')
  }

  function toggleTag(tag) {
    setEtiquetas(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }

  function handleSave() {
    if (!emocion) return

    const data = { emocion, intensidad, nota, etiquetas }

    if (existingEntry) {
      updateEntry(existingEntry.id, data)
    } else {
      addEntry(data)
    }

    setSaved(true)
    setTimeout(() => {
      const updatedEntry = { ...existingEntry, ...data, fecha: new Date().toISOString().split('T')[0] }
      setExistingEntry(updatedEntry)
      setMode('view')
      setSaved(false)
    }, 1500)
  }

  // Color dinámico del slider según intensidad
  function getIntensityColor() {
    if (intensidad <= 3) return '#6BCB77'
    if (intensidad <= 6) return '#FFB347'
    return '#FF6B6B'
  }

  // Vista del registro existente
  if (mode === 'view' && existingEntry) {
    const emotion = getEmotionById(existingEntry.emocion)
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-texto mb-6">Diario de hoy 📖</h1>
        <div className="bg-card rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl"
              style={{ backgroundColor: `${emotion?.color}25` }}
            >
              {emotion?.emoji}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-texto">{emotion?.label}</h2>
              <p className="text-texto/50">Intensidad: {existingEntry.intensidad}/10</p>
              <p className="text-sm text-texto/40">{existingEntry.fecha}</p>
            </div>
          </div>

          {existingEntry.nota && (
            <div className="mb-4 p-4 rounded-xl bg-background">
              <p className="text-texto/70">{existingEntry.nota}</p>
            </div>
          )}

          {existingEntry.etiquetas?.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-4">
              {existingEntry.etiquetas.map(tag => (
                <span key={tag} className="text-sm px-3 py-1 rounded-full bg-secondary/10 text-secondary font-medium">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <button
            onClick={startEdit}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary/10 text-primary rounded-xl font-medium hover:bg-primary/20 transition-colors text-sm"
          >
            <Edit3 className="w-4 h-4" />
            Editar registro
          </button>
        </div>
      </div>
    )
  }

  // Formulario de nuevo registro / edición
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-texto mb-2">
        {existingEntry ? 'Editar registro' : '¿Cómo te sientes hoy?'} {existingEntry ? '✏️' : '🌈'}
      </h1>
      <p className="text-texto/50 mb-6">
        {existingEntry ? 'Actualiza tu registro emocional' : 'Selecciona tu emoción y cuéntanos más'}
      </p>

      {/* Éxito al guardar */}
      {saved && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-card rounded-2xl shadow-xl p-8 text-center animate-bounce-in">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-3" />
            <p className="text-xl font-bold text-texto">¡Registro guardado! 🎉</p>
            <p className="text-texto/50 text-sm mt-1">Sigue así, cada día cuenta</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Selector de emoción */}
        <div>
          <label className="block text-sm font-semibold text-texto mb-3">
            1. Selecciona tu emoción
          </label>
          <EmotionWheel selected={emocion} onSelect={setEmocion} />
        </div>

        {/* Intensidad */}
        <div>
          <label className="block text-sm font-semibold text-texto mb-3">
            2. ¿Qué tan intensa es? <span className="font-bold" style={{ color: getIntensityColor() }}>{intensidad}/10</span>
          </label>
          <div className="bg-card rounded-2xl p-5 shadow-sm border border-gray-100">
            <input
              type="range"
              min="1"
              max="10"
              value={intensidad}
              onChange={(e) => setIntensidad(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${getIntensityColor()} 0%, ${getIntensityColor()} ${(intensidad - 1) * 11.1}%, #E5E7EB ${(intensidad - 1) * 11.1}%, #E5E7EB 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-texto/40 mt-2">
              <span>Baja</span>
              <span>Media</span>
              <span>Alta</span>
            </div>
          </div>
        </div>

        {/* Nota */}
        <div>
          <label className="block text-sm font-semibold text-texto mb-3">
            3. Cuéntanos más (opcional)
          </label>
          <textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            rows={4}
            placeholder="¿Qué pasó hoy? ¿Qué te hizo sentir así? Escribe libremente... 💭"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-card text-texto placeholder:text-texto/30 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none"
          />
        </div>

        {/* Etiquetas */}
        <div>
          <label className="block text-sm font-semibold text-texto mb-3">
            4. ¿En qué contexto? (opcional)
          </label>
          <div className="flex gap-2 flex-wrap">
            {CONTEXT_TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${etiquetas.includes(tag)
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-card text-texto/60 border border-gray-200 hover:border-primary/30'
                  }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Botón guardar */}
        <button
          onClick={handleSave}
          disabled={!emocion}
          className="w-full py-3.5 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          <Save className="w-5 h-5" />
          {existingEntry ? 'Actualizar registro' : 'Guardar registro'}
        </button>
      </div>
    </div>
  )
}
