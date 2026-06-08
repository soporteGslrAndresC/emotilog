import { getEmotionById } from '../utils/emotions'

export default function EmotionCard({ entry, onClick }) {
  const emotion = getEmotionById(entry.emocion)
  if (!emotion) return null

  return (
    <div
      onClick={onClick}
      className="bg-card rounded-2xl shadow-sm p-4 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow border border-gray-100"
    >
      <div
        className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shrink-0"
        style={{ backgroundColor: `${emotion.color}25` }}
      >
        {emotion.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-texto">{emotion.label}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
            {entry.intensidad}/10
          </span>
        </div>
        {entry.nota && (
          <p className="text-sm text-texto/60 truncate">{entry.nota}</p>
        )}
        <div className="flex gap-1.5 mt-1.5 flex-wrap">
          {entry.etiquetas?.map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-medium">
              {tag}
            </span>
          ))}
        </div>
      </div>
      <span className="text-xs text-texto/40 shrink-0">{entry.fecha}</span>
    </div>
  )
}
