'use client'

import Link from 'next/link'

interface SessionSummary {
  id: string
  title: string | null
  mood: number | null
  status: string
  createdAt: string
  _count: { messages: number }
}

interface SessionListProps {
  sessions: SessionSummary[]
}

const moodEmojis: Record<number, string> = {
  1: '😔',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😊',
}

export function SessionList({ sessions }: SessionListProps) {
  if (sessions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-3">🎙️</div>
        <p className="text-warmgray-600 font-medium">No sessions yet</p>
        <p className="text-sm text-warmgray-400 mt-1">
          Start your first conversation with your coach.
        </p>
        <Link
          href="/coach"
          className="inline-block mt-4 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700"
        >
          Talk to Coach
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {sessions.map((session) => (
        <Link
          key={session.id}
          href={`/coach/history/${session.id}`}
          className="block bg-white rounded-xl border border-warmgray-100 p-4 hover:border-warmgray-200 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-warmgray-900 truncate">
                {session.title || 'Untitled Session'}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-warmgray-500">
                  {formatDate(session.createdAt)}
                </span>
                <span className="text-xs text-warmgray-300">|</span>
                <span className="text-xs text-warmgray-500">
                  {session._count.messages} messages
                </span>
              </div>
            </div>
            {session.mood && (
              <span className="text-xl ml-2">
                {moodEmojis[session.mood] || '😐'}
              </span>
            )}
          </div>
        </Link>
      ))}
    </div>
  )
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}
