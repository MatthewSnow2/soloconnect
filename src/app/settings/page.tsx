'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import { BottomNav } from '@/components/BottomNav'

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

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

  async function handleSignOut() {
    await signOut({ callbackUrl: '/' })
  }

  return (
    <main className="min-h-screen bg-warmgray-50 pb-24">
      <header className="bg-white border-b border-warmgray-100 px-6 py-4 flex items-center gap-4">
        <Link href="/dashboard" className="text-warmgray-500">←</Link>
        <h1 className="text-xl font-semibold text-warmgray-900">Settings</h1>
      </header>

      <div className="max-w-md mx-auto px-6 py-6 space-y-6">
        {/* Account */}
        <section className="bg-white rounded-xl border border-warmgray-100 overflow-hidden">
          <div className="px-4 py-3 bg-warmgray-50 border-b border-warmgray-100">
            <h2 className="text-sm font-medium text-warmgray-500">Account</h2>
          </div>
          <div className="p-4">
            <p className="text-warmgray-900">{session.user?.name || 'No name set'}</p>
            <p className="text-sm text-warmgray-500">{session.user?.email}</p>
          </div>
        </section>

        {/* Privacy */}
        <section className="bg-white rounded-xl border border-warmgray-100 overflow-hidden">
          <div className="px-4 py-3 bg-warmgray-50 border-b border-warmgray-100">
            <h2 className="text-sm font-medium text-warmgray-500">Privacy</h2>
          </div>
          <div className="divide-y divide-warmgray-100">
            <button className="w-full px-4 py-3 text-left flex justify-between items-center hover:bg-warmgray-50">
              <span className="text-warmgray-900">Export my data</span>
              <span className="text-warmgray-400">→</span>
            </button>
            <button className="w-full px-4 py-3 text-left flex justify-between items-center hover:bg-warmgray-50">
              <span className="text-red-600">Delete my account</span>
              <span className="text-warmgray-400">→</span>
            </button>
          </div>
        </section>

        {/* About */}
        <section className="bg-white rounded-xl border border-warmgray-100 overflow-hidden">
          <div className="px-4 py-3 bg-warmgray-50 border-b border-warmgray-100">
            <h2 className="text-sm font-medium text-warmgray-500">About</h2>
          </div>
          <div className="divide-y divide-warmgray-100">
            <div className="px-4 py-3 flex justify-between">
              <span className="text-warmgray-600">Version</span>
              <span className="text-warmgray-900">1.0.0</span>
            </div>
            <button className="w-full px-4 py-3 text-left flex justify-between items-center hover:bg-warmgray-50">
              <span className="text-warmgray-900">Privacy Policy</span>
              <span className="text-warmgray-400">→</span>
            </button>
            <button className="w-full px-4 py-3 text-left flex justify-between items-center hover:bg-warmgray-50">
              <span className="text-warmgray-900">Terms of Service</span>
              <span className="text-warmgray-400">→</span>
            </button>
          </div>
        </section>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full py-3 px-4 bg-warmgray-100 text-warmgray-700 font-medium rounded-xl hover:bg-warmgray-200"
        >
          Sign Out
        </button>

        {/* Footer */}
        <p className="text-center text-xs text-warmgray-500 pt-4">
          Made with care for real relationships.
        </p>
      </div>

      <BottomNav />
    </main>
  )
}
