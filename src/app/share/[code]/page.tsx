'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { PartnerResponse } from '@/components/PartnerResponse'

interface SharedPromptData {
  prompt: string
  responded: boolean
  expired: boolean
}

export default function PartnerSharePage() {
  const params = useParams()
  const router = useRouter()
  const code = params.code as string
  
  const [data, setData] = useState<SharedPromptData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPrompt() {
      try {
        const res = await fetch(`/api/share/${code}`)
        if (res.status === 404) {
          setError('This link has expired or doesn\'t exist.')
          return
        }
        if (!res.ok) {
          setError('Something went wrong. Please try again.')
          return
        }
        const promptData = await res.json()
        setData(promptData)
      } catch {
        setError('Failed to load. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }

    fetchPrompt()
  }, [code])

  async function handleSubmit(response: string) {
    try {
      const res = await fetch(`/api/share/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response }),
      })

      if (res.ok) {
        setData(prev => prev ? { ...prev, responded: true } : null)
      }
    } catch {
      // Handle error silently, user can retry
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-warmgray-50 flex items-center justify-center">
        <div className="text-warmgray-500">Loading...</div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-warmgray-50 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">😕</div>
          <h1 className="text-xl font-semibold text-warmgray-900">Oops</h1>
          <p className="text-warmgray-600 mt-2">{error}</p>
        </div>
      </main>
    )
  }

  if (data?.responded) {
    return (
      <main className="min-h-screen bg-warmgray-50 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">💕</div>
          <h1 className="text-xl font-semibold text-warmgray-900">Response sent!</h1>
          <p className="text-warmgray-600 mt-2">
            Your partner will see your response. Thanks for connecting.
          </p>
          <div className="mt-6 p-4 bg-white rounded-xl border border-warmgray-100">
            <p className="text-sm text-warmgray-600">
              Want to try SoloConnect yourself?
            </p>
            <button 
              onClick={() => router.push('/')}
              className="mt-2 text-primary-600 font-medium text-sm hover:underline"
            >
              Learn more →
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 to-warmgray-50 px-6 py-12">
      <div className="max-w-sm mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-primary-600 text-sm font-medium">Someone wants to connect with you</p>
          <h1 className="text-2xl font-bold text-warmgray-900 mt-2">
            Quick Question
          </h1>
        </div>

        {/* Partner Response Component */}
        {data && (
          <PartnerResponse 
            prompt={data.prompt} 
            onSubmit={handleSubmit} 
          />
        )}

        {/* Privacy note */}
        <p className="text-center text-xs text-warmgray-500 mt-8">
          Your response is only shared with the person who sent this link.
          <br />
          No account needed. No data sold.
        </p>
      </div>
    </main>
  )
}
