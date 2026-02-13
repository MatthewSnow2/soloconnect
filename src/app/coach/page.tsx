'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useCallback, useRef } from 'react'
import { RecordButton, type RecordButtonState } from '@/components/coach/RecordButton'
import { AudioWaveform } from '@/components/coach/AudioWaveform'
import { MessageBubble } from '@/components/coach/MessageBubble'
import { CoachStatus, type CoachState } from '@/components/coach/CoachStatus'
import { AudioRecorder, MAX_RECORDING_DURATION_MS, getFileExtension } from '@/lib/audio-recorder'
import { BottomNav } from '@/components/BottomNav'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export default function CoachPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [buttonState, setButtonState] = useState<RecordButtonState>('idle')
  const [coachState, setCoachState] = useState<CoachState>('ready')
  const [permissionDenied, setPermissionDenied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [textInput, setTextInput] = useState('')
  const [showTextInput, setShowTextInput] = useState(false)
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)

  const recorderRef = useRef<AudioRecorder | null>(null)
  const durationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  // Create or resume session on load
  useEffect(() => {
    if (!session) return

    async function initSession() {
      try {
        // Try to create a new session
        const res = await fetch('/api/coach/sessions', { method: 'POST' })
        const data = await res.json()

        if (res.ok) {
          setSessionId(data.session.id)
        } else if (res.status === 409 && data.session) {
          // Resume existing active session
          setSessionId(data.session.id)
          await loadMessages(data.session.id)
        }
      } catch {
        setError('Could not start session')
      }
    }

    initSession()
  }, [session])

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      recorderRef.current?.cancel()
      if (durationTimerRef.current) clearTimeout(durationTimerRef.current)
    }
  }, [])

  async function loadMessages(sid: string) {
    try {
      const res = await fetch(`/api/coach/sessions/${sid}`)
      if (res.ok) {
        const data = await res.json()
        setMessages(data.session.messages || [])
      }
    } catch {
      // Non-critical
    }
  }

  const sendTextTurn = useCallback(async (text: string) => {
    if (!sessionId || !text.trim()) return

    setCoachState('thinking')
    setError(null)

    try {
      const res = await fetch(`/api/coach/sessions/${sessionId}/turn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to send message')
      }

      const data = await res.json()
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setCoachState('ready')
    }
  }, [sessionId])

  const handleRecordStart = useCallback(async () => {
    setError(null)

    try {
      const recorder = new AudioRecorder()
      recorderRef.current = recorder
      await recorder.start()

      setButtonState('recording')
      setCoachState('listening')

      const node = recorder.getAnalyserNode()
      setAnalyser(node)

      durationTimerRef.current = setTimeout(async () => {
        if (recorderRef.current?.state === 'recording') {
          await handleRecordStop()
        }
      }, MAX_RECORDING_DURATION_MS)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setPermissionDenied(true)
      } else {
        setError('Could not access microphone. Please check your device settings.')
      }
      setButtonState('idle')
      setCoachState('ready')
    }
  }, [])

  const handleRecordStop = useCallback(async () => {
    if (durationTimerRef.current) {
      clearTimeout(durationTimerRef.current)
      durationTimerRef.current = null
    }

    const recorder = recorderRef.current
    if (!recorder || recorder.state !== 'recording') return

    setButtonState('processing')
    setCoachState('understanding')
    setAnalyser(null)

    try {
      const result = await recorder.stop()

      // Transcribe
      const formData = new FormData()
      const extension = getFileExtension(result.mimeType)
      formData.append('audio', result.blob, `recording.${extension}`)
      formData.append('durationMs', String(result.durationMs))

      const transcribeRes = await fetch('/api/coach/transcribe', {
        method: 'POST',
        body: formData,
      })

      if (!transcribeRes.ok) {
        const data = await transcribeRes.json()
        throw new Error(data.error || 'Transcription failed')
      }

      const { text } = await transcribeRes.json()

      // Send transcribed text as a turn
      await sendTextTurn(text)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setCoachState('ready')
    } finally {
      setButtonState('idle')
      recorderRef.current = null
    }
  }, [sendTextTurn])

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!textInput.trim()) return
    const text = textInput
    setTextInput('')
    await sendTextTurn(text)
  }

  const handleEndSession = async () => {
    if (!sessionId) return

    try {
      await fetch(`/api/coach/sessions/${sessionId}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      setSessionId(null)
      setMessages([])
      setCoachState('ready')
    } catch {
      setError('Could not end session')
    }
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
    <main className="min-h-screen bg-warmgray-50 pb-24 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-warmgray-100 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-warmgray-900">Voice Coach</h1>
          <CoachStatus state={coachState} />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTextInput(!showTextInput)}
            className="text-xs text-warmgray-500 hover:text-warmgray-700 px-2 py-1 rounded border border-warmgray-200"
          >
            {showTextInput ? 'Voice' : 'Text'}
          </button>
          {sessionId && messages.length > 0 && (
            <button
              onClick={handleEndSession}
              className="text-xs text-warmgray-500 hover:text-red-600 px-2 py-1 rounded border border-warmgray-200"
            >
              End
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto max-w-md mx-auto w-full px-6 py-4 space-y-3">
        {messages.length === 0 && coachState === 'ready' && (
          <div className="text-center text-warmgray-400 text-sm mt-12">
            <p>Start a conversation with your coach.</p>
            <p className="mt-1">
              {showTextInput ? 'Type a message below.' : 'Hold the button and speak.'}
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            role={msg.role as 'user' | 'assistant'}
            content={msg.content}
            timestamp={msg.createdAt}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-warmgray-100 px-6 py-4">
        <div className="max-w-md mx-auto">
          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

          {showTextInput ? (
            <form onSubmit={handleTextSubmit} className="flex gap-2">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-xl border border-warmgray-200 px-4 py-2 text-sm focus:outline-none focus:border-primary-400"
                disabled={coachState === 'thinking'}
              />
              <button
                type="submit"
                disabled={!textInput.trim() || coachState === 'thinking'}
                className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <AudioWaveform
                analyser={analyser}
                isActive={buttonState === 'recording'}
              />
              <RecordButton
                state={buttonState}
                onRecordStart={handleRecordStart}
                onRecordStop={handleRecordStop}
                permissionDenied={permissionDenied}
                disabled={coachState === 'thinking'}
              />
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
