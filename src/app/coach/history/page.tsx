'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { SessionList } from '@/components/coach/SessionList'
import { BottomNav } from '@/components/BottomNav'

export default function CoachHistoryPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [sessions, setSessions] = useState<Array<{
    id: string
    title: string | null
    mood: number | null
    status: string
    createdAt: string
    _count: { messages: number }
  }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    async function fetchSessions() {
      try {
        const res = await fetch('/api/coach/sessions?limit=50')
        if (res.ok) {
          const data = await res.json()
          setSessions(data.sessions || [])
        }
      } catch {
        // Non-critical
      } finally {
        setLoading(false)
      }
    }
    if (session) fetchSessions()
  }, [session])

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
        <Link href="/coach" className="text-warmgray-500">←</Link>
        <h1 className="text-xl font-semibold text-warmgray-900">Session History</h1>
      </header>

      <div className="max-w-md mx-auto px-6 py-6">
        <SessionList sessions={sessions} />
      </div>

      <BottomNav />
    </main>
  )
}
