import { EMOTIONS } from '../utils/emotions'

export default function EmotionWheel({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {EMOTIONS.map((emotion) => {
        const isSelected = selected === emotion.id
        return (
          <button
            key={emotion.id}
            onClick={() => onSelect(emotion.id)}
            className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer
              ${isSelected
                ? 'scale-105 shadow-lg'
                : 'border-transparent bg-white shadow-sm hover:shadow-md hover:scale-[1.02]'
              }`}
            style={{
              backgroundColor: isSelected ? `${emotion.color}20` : undefined,
              borderColor: isSelected ? emotion.color : 'transparent',
            }}
          >
            <span className="text-4xl">{emotion.emoji}</span>
            <span className={`text-sm font-medium ${isSelected ? 'text-texto' : 'text-texto/70'}`}>
              {emotion.label}
            </span>
            {isSelected && (
              <div
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs"
                style={{ backgroundColor: emotion.color }}
              >
                ✓
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
