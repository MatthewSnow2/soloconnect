'use client'

import Link from 'next/link'
import { MessageBubble } from './MessageBubble'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

interface SessionDetailProps {
  session: {
    id: string
    title: string | null
    mood: number | null
    status: string
    createdAt: string
    messages: Message[]
  }
}

const moodLabels: Record<number, string> = {
  1: 'Struggling',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
}

export function SessionDetail({ session }: SessionDetailProps) {
  return (
    <div>
      {/* Header */}
      <div className="bg-warmgray-50 rounded-xl p-4 mb-4">
        <h2 className="font-semibold text-warmgray-900">
          {session.title || 'Untitled Session'}
        </h2>
        <div className="flex items-center gap-3 mt-2 text-sm text-warmgray-500">
          <span>{formatDateTime(session.createdAt)}</span>
          {session.mood && (
            <span>Mood: {moodLabels[session.mood] || 'Unknown'}</span>
          )}
          <span>{session.messages.length} messages</span>
        </div>
      </div>

      {/* Transcript */}
      <div className="space-y-3">
        {session.messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            role={msg.role}
            content={msg.content}
            timestamp={msg.createdAt}
          />
        ))}
      </div>

      {/* Back link */}
      <div className="mt-6 text-center">
        <Link
          href="/coach/history"
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          Back to session history
        </Link>
      </div>
    </div>
  )
}

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
