'use client'

import { useState } from 'react'

interface PartnerResponseProps {
  prompt: string
  onSubmit: (response: string) => Promise<void>
}

export function PartnerResponse({ prompt, onSubmit }: PartnerResponseProps) {
  const [response, setResponse] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!response.trim()) return
    
    setSubmitting(true)
    await onSubmit(response.trim())
    setSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* The Prompt */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-warmgray-100">
        <p className="text-xl text-warmgray-900 leading-relaxed">
          {prompt}
        </p>
      </div>

      {/* Response Input */}
      <div>
        <label htmlFor="response" className="sr-only">Your response</label>
        <textarea
          id="response"
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          placeholder="Type your response..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl border border-warmgray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none text-lg"
          autoFocus
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting || !response.trim()}
        className="w-full py-4 px-4 bg-primary-600 text-white text-lg font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? 'Sending...' : 'Send Response'}
      </button>

      {/* Quick responses */}
      <div className="pt-4">
        <p className="text-sm text-warmgray-500 text-center mb-3">
          Or tap a quick response:
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {['I love you', "Let's talk later", 'Good question', 'Miss you'].map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => setResponse(quick)}
              className="px-3 py-1.5 bg-warmgray-100 text-warmgray-700 text-sm rounded-full hover:bg-warmgray-200"
            >
              {quick}
            </button>
          ))}
        </div>
      </div>
    </form>
  )
}
