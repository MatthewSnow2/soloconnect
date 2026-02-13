'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { RecordButton, type RecordButtonState } from './RecordButton'
import { AudioWaveform } from './AudioWaveform'
import { MessageBubble } from './MessageBubble'
import { CoachStatus, type CoachState } from './CoachStatus'
import { AudioRecorder, MAX_RECORDING_DURATION_MS, getFileExtension } from '@/lib/audio-recorder'
import type { StreamEvent } from '@/lib/voice-client'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

interface VoiceCoachProps {
  sessionId: string
  initialMessages?: Message[]
  onSessionEnd?: () => void
}

export function VoiceCoach({ sessionId, initialMessages = [], onSessionEnd }: VoiceCoachProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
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

  const playAudio = useCallback(async (url: string) => {
    try {
      setCoachState('speaking')
      const res = await fetch(url)
      if (!res.ok) return

      const audioBuffer = await res.arrayBuffer()
      const audioContext = new AudioContext()
      const decoded = await audioContext.decodeAudioData(audioBuffer)
      const source = audioContext.createBufferSource()
      source.buffer = decoded
      source.connect(audioContext.destination)
      source.onended = () => {
        setCoachState('ready')
        audioContext.close()
      }
      source.start()
    } catch {
      setCoachState('ready')
    }
  }, [])

  const sendVoiceTurn = useCallback(async (blob: Blob, mimeType: string, durationMs: number) => {
    setCoachState('understanding')

    try {
      const formData = new FormData()
      const extension = getFileExtension(mimeType)
      formData.append('audio', blob, `recording.${extension}`)
      formData.append('durationMs', String(durationMs))

      const res = await fetch(`/api/coach/sessions/${sessionId}/turn`, {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to process voice')
      }

      if (!res.body) throw new Error('No response stream')

      // Parse streaming JSON lines
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed) continue

          try {
            const event: StreamEvent = JSON.parse(trimmed)

            if (event.type === 'transcription' && event.text) {
              // Add user message to display
              setMessages((prev) => [
                ...prev,
                {
                  id: `user-${Date.now()}`,
                  role: 'user',
                  content: event.text!,
                  createdAt: new Date().toISOString(),
                },
              ])
              setCoachState('thinking')
            }

            if (event.type === 'response' && event.text) {
              setMessages((prev) => [
                ...prev,
                {
                  id: `assistant-${Date.now()}`,
                  role: 'assistant',
                  content: event.text!,
                  createdAt: new Date().toISOString(),
                },
              ])
            }

            if (event.type === 'audio' && event.url) {
              await playAudio(event.url)
            }

            if (event.type === 'error') {
              throw new Error(event.error || 'Stream error')
            }
          } catch (parseErr) {
            if (parseErr instanceof SyntaxError) continue
            throw parseErr
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setCoachState('ready')
    }
  }, [sessionId, playAudio])

  const sendTextTurn = useCallback(async (text: string) => {
    if (!text.trim()) return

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
        setError('Could not access microphone.')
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
    setAnalyser(null)

    try {
      const result = await recorder.stop()
      await sendVoiceTurn(result.blob, result.mimeType, result.durationMs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setCoachState('ready')
    } finally {
      setButtonState('idle')
      recorderRef.current = null
    }
  }, [sendVoiceTurn])

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!textInput.trim()) return
    const text = textInput
    setTextInput('')
    await sendTextTurn(text)
  }

  const handleEndSession = async () => {
    try {
      await fetch(`/api/coach/sessions/${sessionId}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      onSessionEnd?.()
    } catch {
      setError('Could not end session')
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-warmgray-100">
        <CoachStatus state={coachState} />
        <div className="flex gap-2">
          <button
            onClick={() => setShowTextInput(!showTextInput)}
            className="text-xs text-warmgray-500 hover:text-warmgray-700 px-2 py-1 rounded border border-warmgray-200"
          >
            {showTextInput ? 'Voice' : 'Text'}
          </button>
          {messages.length > 0 && (
            <button
              onClick={handleEndSession}
              className="text-xs text-warmgray-500 hover:text-red-600 px-2 py-1 rounded border border-warmgray-200"
            >
              End
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && coachState === 'ready' && (
          <div className="text-center text-warmgray-400 text-sm mt-8">
            <p>Start a conversation with your coach.</p>
            <p className="mt-1">
              {showTextInput ? 'Type a message below.' : 'Hold the button and speak.'}
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            role={msg.role}
            content={msg.content}
            timestamp={msg.createdAt}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-warmgray-100 px-4 py-3">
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
              className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50"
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
              disabled={coachState === 'thinking' || coachState === 'speaking'}
            />
          </div>
        )}
      </div>
    </div>
  )
}
