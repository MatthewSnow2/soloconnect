'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getTodaysPrompt } from '@/lib/prompts'
import { PromptDisplay } from '@/components/PromptDisplay'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [recentEntries, setRecentEntries] = useState<number>(0)
  const todaysPrompt = getTodaysPrompt()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/entries?limit=7')
        if (res.ok) {
          const data = await res.json()
          setRecentEntries(data.entries?.length || 0)
        }
      } catch {
        // Stats are non-critical
      }
    }
    if (session) fetchStats()
  }, [session])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-warmgray-50 flex items-center justify-center">
        <div className="text-warmgray-500">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const greeting = getGreeting(session.user?.name)

  return (
    <main className="min-h-screen bg-warmgray-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-warmgray-100 px-6 py-4">
        <h1 className="text-xl font-semibold text-warmgray-900">{greeting}</h1>
        <p className="text-sm text-warmgray-600 mt-1">
          {recentEntries > 0 
            ? `${recentEntries} reflection${recentEntries === 1 ? '' : 's'} this week`
            : "Let's start your reflection practice"
          }
        </p>
      </header>

      <div className="max-w-md mx-auto px-6 py-6 space-y-6">
        {/* Today's Prompt */}
        <section>
          <h2 className="text-sm font-medium text-warmgray-500 uppercase tracking-wide mb-3">
            Today's Reflection
          </h2>
          <PromptDisplay prompt={todaysPrompt} />
          <Link
            href={`/reflect?prompt=${todaysPrompt.id}`}
            className="mt-3 block w-full py-3 px-4 bg-primary-600 text-white text-center font-medium rounded-xl hover:bg-primary-700"
          >
            Start Reflecting
          </Link>
        </section>

        {/* Quick Actions */}
        <section>
          <h2 className="text-sm font-medium text-warmgray-500 uppercase tracking-wide mb-3">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/reflect"
              className="bg-white p-4 rounded-xl border border-warmgray-100 hover:border-warmgray-200"
            >
              <div className="text-2xl mb-2">📝</div>
              <div className="font-medium text-warmgray-900">Free Write</div>
              <div className="text-xs text-warmgray-500 mt-1">Journal your thoughts</div>
            </Link>

            <Link
              href="/prepare"
              className="bg-white p-4 rounded-xl border border-warmgray-100 hover:border-warmgray-200"
            >
              <div className="text-2xl mb-2">💬</div>
              <div className="font-medium text-warmgray-900">Prep a Talk</div>
              <div className="text-xs text-warmgray-500 mt-1">Scripts for hard convos</div>
            </Link>

            <Link
              href="/reflect?mode=browse"
              className="bg-white p-4 rounded-xl border border-warmgray-100 hover:border-warmgray-200"
            >
              <div className="text-2xl mb-2">🎯</div>
              <div className="font-medium text-warmgray-900">Browse Prompts</div>
              <div className="text-xs text-warmgray-500 mt-1">Find the right question</div>
            </Link>

            <Link
              href="/share"
              className="bg-white p-4 rounded-xl border border-warmgray-100 hover:border-warmgray-200"
            >
              <div className="text-2xl mb-2">🔗</div>
              <div className="font-medium text-warmgray-900">Partner-Lite</div>
              <div className="text-xs text-warmgray-500 mt-1">Share with partner</div>
            </Link>
          </div>
        </section>

        {/* Insights Teaser */}
        {recentEntries >= 3 && (
          <section className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-xl p-5">
            <h3 className="font-semibold text-primary-900">Weekly Insights Ready</h3>
            <p className="text-sm text-primary-700 mt-1">
              Based on your {recentEntries} reflections, we've noticed some patterns.
            </p>
            <button className="mt-3 text-sm font-medium text-primary-700 hover:text-primary-800">
              View Insights →
            </button>
          </section>
        )}
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-warmgray-100 px-6 py-3">
        <div className="max-w-md mx-auto flex justify-around">
          <Link href="/dashboard" className="flex flex-col items-center text-primary-600">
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

function getGreeting(name?: string | null): string {
  const hour = new Date().getHours()
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  return name ? `${timeGreeting}, ${name}` : timeGreeting
}
