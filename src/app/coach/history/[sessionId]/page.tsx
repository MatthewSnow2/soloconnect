'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { SessionDetail } from '@/components/coach/SessionDetail'
import { BottomNav } from '@/components/BottomNav'

interface SessionData {
  id: string
  title: string | null
  mood: number | null
  status: string
  createdAt: string
  messages: Array<{
    id: string
    role: 'user' | 'assistant'
    content: string
    createdAt: string
  }>
}

export default function SessionDetailPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const sessionId = params.sessionId as string

  const [sessionData, setSessionData] = useState<SessionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await fetch(`/api/coach/sessions/${sessionId}`)
        if (res.ok) {
          const data = await res.json()
          setSessionData(data.session)
        } else {
          setError('Session not found')
        }
      } catch {
        setError('Failed to load session')
      } finally {
        setLoading(false)
      }
    }
    if (session && sessionId) fetchSession()
  }, [session, sessionId])

  if (status === 'loading' || loading) {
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
        <Link href="/coach/history" className="text-warmgray-500">←</Link>
        <h1 className="text-xl font-semibold text-warmgray-900">Session</h1>
      </header>

      <div className="max-w-md mx-auto px-6 py-6">
        {error ? (
          <div className="text-center py-12">
            <p className="text-warmgray-500">{error}</p>
            <Link
              href="/coach/history"
              className="inline-block mt-4 text-sm text-primary-600 hover:text-primary-700"
            >
              Back to history
            </Link>
          </div>
        ) : sessionData ? (
          <SessionDetail session={sessionData} />
        ) : null}
      </div>

      <BottomNav />
    </main>
  )
}
