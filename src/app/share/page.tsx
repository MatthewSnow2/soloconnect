'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { dailyPrompts, getTodaysPrompt, type Prompt } from '@/lib/prompts'

export default function SharePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt>(getTodaysPrompt())
  const [shareLink, setShareLink] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sharedPrompts, setSharedPrompts] = useState<Array<{
    id: string
    prompt: string
    partnerResponse: string | null
    createdAt: string
  }>>([])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    async function fetchShared() {
      try {
        const res = await fetch('/api/share')
        if (res.ok) {
          const data = await res.json()
          setSharedPrompts(data.sharedPrompts || [])
        }
      } catch {
        // Non-critical
      }
    }
    if (session) fetchShared()
  }, [session])

  async function createShareLink() {
    setCreating(true)
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: selectedPrompt.text }),
      })

      if (res.ok) {
        const data = await res.json()
        const link = `${window.location.origin}/share/${data.code}`
        setShareLink(link)
      }
    } catch (error) {
      console.error('Failed to create link:', error)
    } finally {
      setCreating(false)
    }
  }

  async function copyLink() {
    if (!shareLink) return
    await navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-warmgray-50 flex items-center justify-center">
        <div className="text-warmgray-500">Loading...</div>
      </div>
    )
  }

  if (!session) return null

  return (
    <main className="min-h-screen bg-warmgray-50 pb-24">
      <header className="bg-white border-b border-warmgray-100 px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-warmgray-500">←</Link>
        <div>
          <h1 className="text-xl font-semibold text-warmgray-900">Partner-Lite</h1>
          <p className="text-sm text-warmgray-600">Share a prompt—they respond in one tap</p>
        </div>
      </header>

      <div className="max-w-md mx-auto px-6 py-6 space-y-6">
        {/* Explainer */}
        <div className="bg-primary-50 rounded-xl p-4">
          <h3 className="font-medium text-primary-900">How it works</h3>
          <ol className="mt-2 text-sm text-primary-800 space-y-1">
            <li>1. Pick a prompt below</li>
            <li>2. Get a shareable link</li>
            <li>3. Send to your partner (text, email, etc.)</li>
            <li>4. They respond—no app download needed</li>
          </ol>
        </div>

        {/* Prompt Selection */}
        {!shareLink && (
          <>
            <section>
              <h2 className="text-sm font-medium text-warmgray-700 mb-3">
                Choose a prompt to share
              </h2>
              <div className="space-y-2">
                {dailyPrompts.slice(0, 6).map(prompt => (
                  <button
                    key={prompt.id}
                    onClick={() => setSelectedPrompt(prompt)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      selectedPrompt.id === prompt.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-warmgray-200 bg-white hover:border-warmgray-300'
                    }`}
                  >
                    <p className="text-warmgray-900 text-sm">{prompt.text}</p>
                  </button>
                ))}
              </div>
            </section>

            <button
              onClick={createShareLink}
              disabled={creating}
              className="w-full py-3 px-4 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50"
            >
              {creating ? 'Creating link...' : 'Create Share Link'}
            </button>
          </>
        )}

        {/* Share Link Created */}
        {shareLink && (
          <section className="bg-white rounded-xl p-5 border border-warmgray-100">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">🔗</div>
              <h3 className="font-semibold text-warmgray-900">Link created!</h3>
            </div>

            <div className="bg-warmgray-50 rounded-lg p-3 mb-4">
              <p className="text-sm text-warmgray-600 break-all">{shareLink}</p>
            </div>

            <button
              onClick={copyLink}
              className="w-full py-3 px-4 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700"
            >
              {copied ? '✓ Copied!' : 'Copy Link'}
            </button>

            <button
              onClick={() => setShareLink(null)}
              className="w-full mt-2 py-3 px-4 text-warmgray-600 font-medium rounded-xl hover:bg-warmgray-100"
            >
              Share a different prompt
            </button>
          </section>
        )}

        {/* Previous Shares */}
        {sharedPrompts.length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-warmgray-500 uppercase tracking-wide mb-3">
              Previous Shares
            </h2>
            <div className="space-y-3">
              {sharedPrompts.map(sp => (
                <div key={sp.id} className="bg-white rounded-xl p-4 border border-warmgray-100">
                  <p className="text-sm text-warmgray-900">{sp.prompt}</p>
                  {sp.partnerResponse ? (
                    <div className="mt-3 p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-green-700 font-medium mb-1">Partner responded:</p>
                      <p className="text-sm text-green-900">{sp.partnerResponse}</p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-warmgray-500">Awaiting response...</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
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
          <Link href="/prepare" className="flex flex-col items-center text-warmgray-500 hover:text-warmgray-700">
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
