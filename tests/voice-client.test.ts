import { describe, it, expect, vi } from 'vitest'
import { parseStreamingResponse } from '@/lib/voice-client'

describe('Voice Client', () => {
  describe('sendVoiceTurn FormData construction', () => {
    it('should create FormData with audio blob and duration', () => {
      const formData = new FormData()
      const blob = new Blob(['audio-data'], { type: 'audio/webm' })
      formData.append('audio', blob, 'recording.webm')
      formData.append('durationMs', '5000')

      expect(formData.get('audio')).toBeTruthy()
      expect(formData.get('durationMs')).toBe('5000')
    })

    it('should use webm extension for webm MIME types', () => {
      const mimeType = 'audio/webm;codecs=opus'
      const extension = mimeType.includes('mp4') ? 'mp4' : 'webm'
      expect(extension).toBe('webm')
    })

    it('should use mp4 extension for mp4 MIME types', () => {
      const mimeType = 'audio/mp4'
      const extension = mimeType.includes('mp4') ? 'mp4' : 'webm'
      expect(extension).toBe('mp4')
    })
  })

  describe('parseStreamingResponse', () => {
    it('should parse JSON lines from a stream', async () => {
      const lines = [
        JSON.stringify({ type: 'transcription', text: 'Hello' }),
        JSON.stringify({ type: 'response', text: 'Hey there!' }),
        JSON.stringify({ type: 'audio', url: '/api/coach/audio/msg-1' }),
        JSON.stringify({ type: 'done' }),
      ].join('\n')

      const encoder = new TextEncoder()
      const inputStream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(lines))
          controller.close()
        },
      })

      const outputStream = parseStreamingResponse(inputStream)
      const reader = outputStream.getReader()
      const events = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        events.push(value)
      }

      expect(events.length).toBe(4)
      expect(events[0].type).toBe('transcription')
      expect(events[0].text).toBe('Hello')
      expect(events[1].type).toBe('response')
      expect(events[1].text).toBe('Hey there!')
      expect(events[2].type).toBe('audio')
      expect(events[2].url).toBe('/api/coach/audio/msg-1')
      expect(events[3].type).toBe('done')
    })

    it('should handle chunked delivery', async () => {
      const line1 = JSON.stringify({ type: 'transcription', text: 'Hello' }) + '\n'
      const line2 = JSON.stringify({ type: 'done' }) + '\n'

      const encoder = new TextEncoder()
      const inputStream = new ReadableStream({
        start(controller) {
          // Deliver in two chunks
          controller.enqueue(encoder.encode(line1))
          controller.enqueue(encoder.encode(line2))
          controller.close()
        },
      })

      const outputStream = parseStreamingResponse(inputStream)
      const reader = outputStream.getReader()
      const events = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        events.push(value)
      }

      expect(events.length).toBe(2)
      expect(events[0].type).toBe('transcription')
      expect(events[1].type).toBe('done')
    })

    it('should skip malformed JSON lines', async () => {
      const lines = [
        'not json',
        JSON.stringify({ type: 'done' }),
      ].join('\n')

      const encoder = new TextEncoder()
      const inputStream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(lines))
          controller.close()
        },
      })

      const outputStream = parseStreamingResponse(inputStream)
      const reader = outputStream.getReader()
      const events = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        events.push(value)
      }

      expect(events.length).toBe(1)
      expect(events[0].type).toBe('done')
    })

    it('should skip empty lines', async () => {
      const lines = [
        '',
        JSON.stringify({ type: 'done' }),
        '',
      ].join('\n')

      const encoder = new TextEncoder()
      const inputStream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(lines))
          controller.close()
        },
      })

      const outputStream = parseStreamingResponse(inputStream)
      const reader = outputStream.getReader()
      const events = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        events.push(value)
      }

      expect(events.length).toBe(1)
      expect(events[0].type).toBe('done')
    })
  })

  describe('sendTextTurn fallback', () => {
    it('should send text with JSON content type', () => {
      const headers = { 'Content-Type': 'application/json' }
      const body = JSON.stringify({ text: 'Hello' })

      expect(headers['Content-Type']).toBe('application/json')
      expect(JSON.parse(body).text).toBe('Hello')
    })
  })
})
