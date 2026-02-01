'use client'

import { useState } from 'react'
import { type ConversationScript } from '@/lib/scripts'

interface ConversationPrepProps {
  script: ConversationScript
}

export function ConversationPrep({ script }: ConversationPrepProps) {
  const [selectedOpening, setSelectedOpening] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    // In MVP, just show saved confirmation
    // Full version would save to database
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-semibold text-warmgray-900">{script.title}</h2>
        <p className="text-warmgray-600 mt-1">{script.description}</p>
      </div>

      {/* Opening Lines */}
      <section>
        <h3 className="font-medium text-warmgray-900 mb-3">
          Pick an opening line
        </h3>
        <div className="space-y-2">
          {script.openingOptions.map((opening, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedOpening(idx)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selectedOpening === idx
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-warmgray-200 bg-white hover:border-warmgray-300'
              }`}
            >
              <p className="text-warmgray-900 text-sm">"{opening}"</p>
            </button>
          ))}
        </div>
      </section>

      {/* Key Points */}
      <section>
        <h3 className="font-medium text-warmgray-900 mb-3">
          Key points to remember
        </h3>
        <ul className="space-y-2">
          {script.keyPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm text-warmgray-700">
              <span className="text-primary-600 mt-0.5">✓</span>
              {point}
            </li>
          ))}
        </ul>
      </section>

      {/* Phrases */}
      <div className="grid grid-cols-2 gap-4">
        <section className="bg-red-50 rounded-xl p-4">
          <h3 className="font-medium text-red-800 mb-2 text-sm">Avoid saying</h3>
          <ul className="space-y-1">
            {script.phrasesToAvoid.map((phrase, idx) => (
              <li key={idx} className="text-xs text-red-700">• {phrase}</li>
            ))}
          </ul>
        </section>

        <section className="bg-green-50 rounded-xl p-4">
          <h3 className="font-medium text-green-800 mb-2 text-sm">Try saying</h3>
          <ul className="space-y-1">
            {script.phrasesToUse.map((phrase, idx) => (
              <li key={idx} className="text-xs text-green-700">• {phrase}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Closing Lines */}
      <section>
        <h3 className="font-medium text-warmgray-900 mb-3">
          Ways to close the conversation
        </h3>
        <div className="space-y-2">
          {script.closingOptions.map((closing, idx) => (
            <div
              key={idx}
              className="p-3 bg-warmgray-50 rounded-lg text-sm text-warmgray-700"
            >
              "{closing}"
            </div>
          ))}
        </div>
      </section>

      {/* Personal Notes */}
      <section>
        <h3 className="font-medium text-warmgray-900 mb-3">
          Your notes
        </h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any specific things you want to remember..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-warmgray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none text-sm"
        />
      </section>

      {/* Save Button */}
      <button
        onClick={handleSave}
        className="w-full py-3 px-4 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700"
      >
        {saved ? '✓ Saved to your preps' : 'Save This Prep'}
      </button>

      {/* Encouragement */}
      <div className="text-center text-sm text-warmgray-500 py-4">
        <p>You don't have to say it perfectly.</p>
        <p>You just have to say it.</p>
      </div>
    </div>
  )
}
