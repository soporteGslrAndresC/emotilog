export const EMOTIONS = [
  { id: 'feliz', label: 'Feliz', emoji: '😊', color: '#FFD93D', category: 'positiva' },
  { id: 'tranquilo', label: 'Tranquilo', emoji: '😌', color: '#6BCB77', category: 'positiva' },
  { id: 'motivado', label: 'Motivado', emoji: '💪', color: '#4D96FF', category: 'positiva' },
  { id: 'ansioso', label: 'Ansioso', emoji: '😰', color: '#FFB347', category: 'neutra' },
  { id: 'triste', label: 'Triste', emoji: '😢', color: '#74B9FF', category: 'negativa' },
  { id: 'estresado', label: 'Estresado', emoji: '😤', color: '#FF6B6B', category: 'negativa' },
  { id: 'enojado', label: 'Enojado', emoji: '😠', color: '#D63031', category: 'negativa' },
  { id: 'confundido', label: 'Confundido', emoji: '😕', color: '#A29BFE', category: 'neutra' },
]

export const CONTEXT_TAGS = ['Académico', 'Personal', 'Social', 'Laboral']

// 30 frases motivadoras para el Dashboard
export const FRASES_MOTIVADORAS = [
  "Cada día es una nueva oportunidad para crecer 🌱",
  "Tus emociones son válidas, todas ellas 💜",
  "Registrar cómo te sientes es un acto de autocuidado ✨",
  "Pequeños pasos llevan a grandes cambios 🚀",
  "Hoy es un buen día para ser amable contigo mismo 🤗",
  "Tu bienestar emocional es tu superpoder 💪",
  "Respira profundo, lo estás haciendo bien 🌬️",
  "No hay emociones buenas o malas, solo información 📝",
  "Celebra tus pequeños logros de hoy 🎉",
  "Conectar con tus emociones te hace más fuerte 🌟",
  "Mereces un momento de paz hoy 🕊️",
  "Tu salud mental importa, siempre 🧠",
  "Está bien no estar bien a veces 💙",
  "Eres más resiliente de lo que crees 🦋",
  "Hoy es perfecto para empezar algo nuevo 🌈",
  "Confía en tu proceso de crecimiento 🌻",
  "Cada emoción tiene algo que enseñarte 📖",
  "Date permiso para sentir sin juzgarte 🤍",
  "Tu esfuerzo diario cuenta más de lo que imaginas ⭐",
  "La constancia transforma, sigue adelante 🔥",
  "Reconocer cómo te sientes ya es un gran paso 👣",
  "Hoy puedes elegir cuidarte un poco más 🌺",
  "No compares tu capítulo 1 con el capítulo 20 de alguien más 📚",
  "Tienes derecho a descansar y recargar energías 🔋",
  "La vulnerabilidad es valentía disfrazada 🦁",
  "Cada registro emocional es una semilla de autoconocimiento 🌱",
  "Sé paciente contigo, estás aprendiendo 🎓",
  "Tu historia emocional es única y valiosa 💎",
  "Hoy es un buen día para agradecer algo pequeño 🙏",
  "Recuerda: pedir ayuda también es ser fuerte 🤝",
]

// Obtener una emoción por su ID
export function getEmotionById(id) {
  return EMOTIONS.find(e => e.id === id)
}

// Obtener la frase del día basada en la fecha
export function getFraseDelDia() {
  const today = new Date()
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24))
  return FRASES_MOTIVADORAS[dayOfYear % FRASES_MOTIVADORAS.length]
}
