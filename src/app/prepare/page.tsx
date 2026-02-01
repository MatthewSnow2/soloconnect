'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { conversationScripts, type ConversationScript } from '@/lib/scripts'
import { ConversationPrep } from '@/components/ConversationPrep'

export default function PreparePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedScript, setSelectedScript] = useState<ConversationScript | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-warmgray-50 flex items-center justify-center">
        <div className="text-warmgray-500">Loading...</div>
      </div>
    )
  }

  if (!session) return null

  // Script detail view
  if (selectedScript) {
    return (
      <main className="min-h-screen bg-warmgray-50 pb-8">
        <header className="bg-white border-b border-warmgray-100 px-6 py-4 flex items-center gap-4">
          <button 
            onClick={() => setSelectedScript(null)} 
            className="text-warmgray-500"
          >
            ←
          </button>
          <h1 className="text-xl font-semibold text-warmgray-900">Prep Your Conversation</h1>
        </header>

        <div className="max-w-md mx-auto px-6 py-6">
          <ConversationPrep script={selectedScript} />
        </div>
      </main>
    )
  }

  // Script selection view
  const categories = [
    { id: 'money', label: 'Money', emoji: '💰' },
    { id: 'intimacy', label: 'Intimacy', emoji: '💕' },
    { id: 'family', label: 'Family', emoji: '👨‍👩‍👧' },
    { id: 'chores', label: 'Chores', emoji: '🏠' },
    { id: 'future', label: 'Future', emoji: '🔮' },
  ] as const

  return (
    <main className="min-h-screen bg-warmgray-50 pb-24">
      <header className="bg-white border-b border-warmgray-100 px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-warmgray-500">←</Link>
        <div>
          <h1 className="text-xl font-semibold text-warmgray-900">Conversation Prep</h1>
          <p className="text-sm text-warmgray-600">Scripts for the talks you've been avoiding</p>
        </div>
      </header>

      <div className="max-w-md mx-auto px-6 py-6 space-y-6">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              className="flex items-center gap-1 px-3 py-1.5 bg-white rounded-full border border-warmgray-200 text-sm whitespace-nowrap hover:border-primary-300"
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Scripts */}
        <div className="space-y-3">
          {conversationScripts.map(script => (
            <button
              key={script.id}
              onClick={() => setSelectedScript(script)}
              className="w-full text-left bg-white p-5 rounded-xl border border-warmgray-100 hover:border-primary-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-warmgray-900">{script.title}</h3>
                  <p className="text-sm text-warmgray-600 mt-1">{script.description}</p>
                </div>
                <span className="text-warmgray-400 text-xl">→</span>
              </div>
              <div className="mt-3">
                <span className="inline-block px-2 py-0.5 bg-warmgray-100 text-warmgray-600 text-xs rounded-full capitalize">
                  {script.category}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Tip */}
        <div className="bg-primary-50 rounded-xl p-4">
          <p className="text-sm text-primary-800">
            <strong>Tip:</strong> Read through the script before the conversation. 
            Pick one opening line that feels natural to you. You've got this.
          </p>
        </div>
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-warmgray-100 px-6 py-3">
        <div className="max-w-md mx-auto flex justify-around">
          <Link href="/dashboard" className="flex flex-col items-center text-warmgray-500 hover:text-warmgray-700">
            <span className="text-xl">🏠</span>
            <span className="text-xs mt-1">Home</span>
          </Link>
          <Link href="/reflect" className="flex flex-col items-center text-warmgray-500 hover:text-warmgray-700">
            <span className="text-xl">📝</span>
            <span className="text-xs mt-1">Reflect</span>
          </Link>
          <Link href="/prepare" className="flex flex-col items-center text-primary-600">
            <span className="text-xl">💬</span>
            <span className="text-xs mt-1">Prepare</span>
          </Link>
          <Link href="/settings" className="flex flex-col items-center text-warmgray-500 hover:text-warmgray-700">
            <span className="text-xl">⚙️</span>
            <span className="text-xs mt-1">Settings</span>
          </Link>
        </div>
      </nav>
    </main>
  )
}
