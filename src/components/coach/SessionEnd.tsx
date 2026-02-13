'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MoodPicker } from '@/components/MoodPicker'

interface SessionEndProps {
  sessionTitle?: string
  onSubmitMood: (mood: number) => Promise<void>
}

export function SessionEnd({ sessionTitle, onSubmitMood }: SessionEndProps) {
  const [mood, setMood] = useState(3)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    setSubmitting(true)
    try {
      await onSubmitMood(mood)
      setSubmitted(true)
    } catch {
      // Non-critical
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-3">✨</div>
        <h2 className="text-xl font-semibold text-warmgray-900">
          Session complete
        </h2>
        {sessionTitle && (
          <p className="text-warmgray-600 mt-2">{sessionTitle}</p>
        )}
        <div className="flex gap-3 justify-center mt-6">
          <Link
            href="/coach"
            className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700"
          >
            Start New Session
          </Link>
          <Link
            href="/dashboard"
            className="px-4 py-2 bg-warmgray-100 text-warmgray-700 text-sm font-medium rounded-xl hover:bg-warmgray-200"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="py-6">
      <h2 className="text-lg font-semibold text-warmgray-900 text-center">
        How are you feeling after this conversation?
      </h2>
      <div className="mt-4">
        <MoodPicker value={mood} onChange={setMood} />
      </div>
      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="mt-6 w-full py-3 px-4 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50"
      >
        {submitting ? 'Saving...' : 'Done'}
      </button>
    </div>
  )
}
