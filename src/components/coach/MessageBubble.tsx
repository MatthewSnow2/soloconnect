'use client'

interface MessageBubbleProps {
  role: 'user' | 'assistant'
  content: string
  timestamp?: Date | string
}

export function MessageBubble({ role, content, timestamp }: MessageBubbleProps) {
  const isUser = role === 'user'

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}
    >
      <div
        className={`
          max-w-[85%] rounded-2xl px-4 py-3
          ${isUser
            ? 'bg-warmgray-200 text-warmgray-900 rounded-br-md'
            : 'bg-white border border-primary-100 text-warmgray-900 rounded-bl-md'
          }
        `}
      >
        {!isUser && (
          <div className="text-xs font-medium text-primary-600 mb-1">Coach</div>
        )}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
        {timestamp && (
          <div className={`text-xs mt-1 ${isUser ? 'text-warmgray-500' : 'text-warmgray-400'}`}>
            {formatTime(timestamp)}
          </div>
        )}
      </div>
    </div>
  )
}

function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}
