interface ReflectionCardProps {
  entry: {
    id: string
    prompt: string
    content: string
    mood: number
    createdAt: string
  }
}

const moodEmojis: Record<number, string> = {
  1: '😔',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😊',
}

export function ReflectionCard({ entry }: ReflectionCardProps) {
  const date = new Date(entry.createdAt)
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="bg-white rounded-xl p-4 border border-warmgray-100">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-warmgray-500">{formattedDate}</span>
        <span className="text-lg">{moodEmojis[entry.mood] || '😐'}</span>
      </div>
      <p className="text-sm text-warmgray-600 italic mb-2">"{entry.prompt}"</p>
      <p className="text-warmgray-900 line-clamp-3">{entry.content}</p>
    </div>
  )
}
