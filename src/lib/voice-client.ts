/**
 * Client-side API wrapper for coach voice endpoints.
 * Handles session management, turn submission (voice and text),
 * and streaming JSON line parsing.
 */

export interface VoiceSession {
  id: string
  userId: string
  title: string | null
  topic: string | null
  mood: number | null
  status: string
  createdAt: string
  updatedAt: string
}

export interface VoiceMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant'
  content: string
  durationMs: number | null
  tokenCount: number | null
  createdAt: string
}

export interface StreamEvent {
  type: 'transcription' | 'response' | 'audio' | 'done' | 'error'
  text?: string
  url?: string
  error?: string
}

export async function startSession(): Promise<VoiceSession> {
  const res = await fetch('/api/coach/sessions', { method: 'POST' })
  const data = await res.json()

  if (!res.ok) {
    if (res.status === 409 && data.session) {
      // Return existing active session
      return data.session
    }
    throw new Error(data.error || 'Failed to create session')
  }

  return data.session
}

export async function sendTextTurn(
  sessionId: string,
  text: string
): Promise<{ userMessage: VoiceMessage; assistantMessage: VoiceMessage }> {
  const res = await fetch(`/api/coach/sessions/${sessionId}/turn`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })

  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to send message')
  }

  return res.json()
}

export async function sendVoiceTurn(
  sessionId: string,
  audioBlob: Blob,
  mimeType: string,
  durationMs: number
): Promise<ReadableStream<StreamEvent>> {
  const formData = new FormData()
  const extension = mimeType.includes('mp4') ? 'mp4' : 'webm'
  formData.append('audio', audioBlob, `recording.${extension}`)
  formData.append('durationMs', String(durationMs))

  const res = await fetch(`/api/coach/sessions/${sessionId}/turn`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to process voice turn')
  }

  if (!res.body) {
    throw new Error('No response stream')
  }

  return parseStreamingResponse(res.body)
}

export async function endSession(
  sessionId: string,
  mood?: number
): Promise<VoiceSession> {
  const res = await fetch(`/api/coach/sessions/${sessionId}/end`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mood }),
  })

  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to end session')
  }

  const data = await res.json()
  return data.session
}

export async function getSession(
  sessionId: string
): Promise<VoiceSession & { messages: VoiceMessage[] }> {
  const res = await fetch(`/api/coach/sessions/${sessionId}`)

  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to fetch session')
  }

  const data = await res.json()
  return data.session
}

export async function listSessions(
  limit = 20,
  offset = 0
): Promise<VoiceSession[]> {
  const res = await fetch(`/api/coach/sessions?limit=${limit}&offset=${offset}`)

  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to fetch sessions')
  }

  const data = await res.json()
  return data.sessions
}

/**
 * Parse streaming JSON lines from the turn response.
 * Each line is a JSON object: { type, text?, url?, error? }
 */
export function parseStreamingResponse(
  body: ReadableStream<Uint8Array>
): ReadableStream<StreamEvent> {
  const decoder = new TextDecoder()
  let buffer = ''

  return new ReadableStream<StreamEvent>({
    async start(controller) {
      const reader = body.getReader()

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')

          // Keep the last potentially incomplete line in the buffer
          buffer = lines.pop() || ''

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed) continue

            try {
              const event = JSON.parse(trimmed) as StreamEvent
              controller.enqueue(event)
            } catch {
              // Skip malformed lines
            }
          }
        }

        // Process any remaining buffer
        if (buffer.trim()) {
          try {
            const event = JSON.parse(buffer.trim()) as StreamEvent
            controller.enqueue(event)
          } catch {
            // Skip
          }
        }

        controller.close()
      } catch (err) {
        controller.error(err)
      }
    },
  })
}
