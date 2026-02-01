'use client'

import { Suspense } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { dailyPrompts, getTodaysPrompt, getRandomPrompt, type Prompt } from '@/lib/prompts'
import { PromptDisplay } from '@/components/PromptDisplay'
import { MoodPicker } from '@/components/MoodPicker'

function ReflectContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const promptId = searchParams.get('prompt')
  const mode = searchParams.get('mode')
  
  const [currentPrompt, setCurrentPrompt] = useState<Prompt | null>(null)
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<number>(3)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [browsing, setBrowsing] = useState(mode === 'browse')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    if (promptId) {
      const found = dailyPrompts.find(p => p.id === promptId)
      setCurrentPrompt(found || getTodaysPrompt())
      setBrowsing(false)
    } else if (!mode) {
      setCurrentPrompt(getTodaysPrompt())
    }
  }, [promptId, mode])

  async function handleSave() {
    if (!content.trim() || !currentPrompt) return
    
    setSaving(true)
    try {
      const res = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: currentPrompt.text,
          content: content.trim(),
          mood,
          topics: [],
        }),
      })

      if (res.ok) {
        setSaved(true)
        setTimeout(() => {
          router.push('/dashboard')
        }, 1500)
      }
    } catch (error) {
      console.error('Failed to save:', error)
    } finally {
      setSaving(false)
    }
  }

  function selectPrompt(prompt: Prompt) {
    setCurrentPrompt(prompt)
    setBrowsing(false)
  }

  function skipPrompt() {
    setCurrentPrompt(getRandomPrompt(currentPrompt?.id))
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-warmgray-50 flex items-center justify-center">
        <div className="text-warmgray-500">Loading...</div>
      </div>
    )
  }

  if (!session) return null

  // Browse mode
  if (browsing) {
    const categories = ['connection', 'appreciation', 'dreams', 'memories', 'growth'] as const
    
    return (
      <main className="min-h-screen bg-warmgray-50 pb-8">
        <header className="bg-white border-b border-warmgray-100 px-6 py-4 flex items-center gap-4">
          <Link href="/dashboard" className="text-warmgray-500">←</Link>
          <h1 className="text-xl font-semibold text-warmgray-900">Browse Prompts</h1>
        </header>

        <div className="max-w-md mx-auto px-6 py-6 space-y-6">
          {categories.map(category => (
            <section key={category}>
              <h2 className="text-sm font-medium text-warmgray-500 uppercase tracking-wide mb-3 capitalize">
                {category}
              </h2>
              <div className="space-y-2">
                {dailyPrompts
                  .filter(p => p.category === category)
                  .slice(0, 3)
                  .map(prompt => (
                    <button
                      key={prompt.id}
                      onClick={() => selectPrompt(prompt)}
                      className="w-full text-left bg-white p-4 rounded-xl border border-warmgray-100 hover:border-primary-200"
                    >
                      <p className="text-warmgray-900">{prompt.text}</p>
                    </button>
                  ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    )
  }

  // Saved confirmation
  if (saved) {
    return (
      <main className="min-h-screen bg-warmgray-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-5xl mb-4">✨</div>
          <h2 className="text-xl font-semibold text-warmgray-900">Reflection saved</h2>
          <p className="text-warmgray-600 mt-2">Nice work. Every reflection matters.</p>
        </div>
      </main>
    )
  }

  // Reflection mode
  return (
    <main className="min-h-screen bg-warmgray-50 pb-8">
      <header className="bg-white border-b border-warmgray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-warmgray-500">←</Link>
          <h1 className="text-xl font-semibold text-warmgray-900">Reflect</h1>
        </div>
        <button 
          onClick={skipPrompt}
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          Different prompt
        </button>
      </header>

      <div className="max-w-md mx-auto px-6 py-6 space-y-6">
        {currentPrompt && (
          <PromptDisplay prompt={currentPrompt} />
        )}

        <div>
          <label className="block text-sm font-medium text-warmgray-700 mb-2">
            How are you feeling right now?
          </label>
          <MoodPicker value={mood} onChange={setMood} />
        </div>

        <div>
          <label className="block text-sm font-medium text-warmgray-700 mb-2">
            Your thoughts
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write freely. This is just for you..."
            rows={8}
            className="w-full px-4 py-3 rounded-xl border border-warmgray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
          />
          <p className="text-xs text-warmgray-500 mt-1">
            {content.length} characters
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || !content.trim()}
          className="w-full py-3 px-4 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Reflection'}
        </button>
      </div>
    </main>
  )
}

export default function ReflectPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-warmgray-50 flex items-center justify-center">
        <div className="text-warmgray-500">Loading...</div>
      </div>
    }>
      <ReflectContent />
    </Suspense>
  )
}
