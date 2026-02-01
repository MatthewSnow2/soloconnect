interface MoodPickerProps {
  value: number
  onChange: (mood: number) => void
}

const moods = [
  { value: 1, emoji: '😔', label: 'Struggling' },
  { value: 2, emoji: '😕', label: 'Low' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😊', label: 'Great' },
]

export function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <div className="flex justify-between gap-2">
      {moods.map((mood) => (
        <button
          key={mood.value}
          type="button"
          onClick={() => onChange(mood.value)}
          className={`flex-1 py-3 rounded-xl transition-all ${
            value === mood.value
              ? 'bg-primary-100 border-2 border-primary-500'
              : 'bg-warmgray-50 border-2 border-transparent hover:bg-warmgray-100'
          }`}
        >
          <div className="text-2xl">{mood.emoji}</div>
          <div className="text-xs text-warmgray-600 mt-1">{mood.label}</div>
        </button>
      ))}
    </div>
  )
}
