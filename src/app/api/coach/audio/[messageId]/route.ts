import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import OpenAI from 'openai'
import { prisma } from '@/lib/db'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// In-memory LRU cache for TTS audio (keyed by messageId, 30-min TTL)
const audioCache = new Map<string, { buffer: ArrayBuffer; timestamp: number }>()
const CACHE_TTL_MS = 30 * 60 * 1000 // 30 minutes
const MAX_CACHE_SIZE = 50

function cleanCache() {
  const now = Date.now()
  const keysToDelete: string[] = []

  audioCache.forEach((value, key) => {
    if (now - value.timestamp > CACHE_TTL_MS) {
      keysToDelete.push(key)
    }
  })

  keysToDelete.forEach((key) => audioCache.delete(key))

  // Evict oldest if over max size
  if (audioCache.size > MAX_CACHE_SIZE) {
    const entries: Array<[string, { buffer: ArrayBuffer; timestamp: number }]> = []
    audioCache.forEach((value, key) => entries.push([key, value]))
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp)

    const toDelete = entries.slice(0, audioCache.size - MAX_CACHE_SIZE)
    toDelete.forEach(([key]) => audioCache.delete(key))
  }
}

export async function GET(
  _request: Request,
  { params }: { params: { messageId: string } }
) {
  try {
    const session = await getServerSession()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'TTS is not configured' },
        { status: 503 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Verify message exists and belongs to user's session
    const message = await prisma.voiceMessage.findUnique({
      where: { id: params.messageId },
      include: {
        session: { select: { userId: true } },
      },
    })

    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 })
    }

    if (message.session.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Only generate TTS for assistant messages
    if (message.role !== 'assistant') {
      return NextResponse.json(
        { error: 'TTS only available for coach messages' },
        { status: 400 }
      )
    }

    // Check cache
    const cached = audioCache.get(params.messageId)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return new NextResponse(cached.buffer, {
        headers: {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': 'private, max-age=1800',
        },
      })
    }

    // Generate TTS
    const ttsResponse = await openai.audio.speech.create({
      model: 'tts-1',
      voice: 'nova',
      input: message.content,
      response_format: 'mp3',
    })

    const buffer = await ttsResponse.arrayBuffer()

    // Cache the result
    cleanCache()
    audioCache.set(params.messageId, { buffer, timestamp: Date.now() })

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'private, max-age=1800',
      },
    })
  } catch (error) {
    console.error('TTS error:', error)

    if (error instanceof OpenAI.APIError) {
      return NextResponse.json(
        { error: 'TTS service error. Please try again.' },
        { status: 502 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to generate audio' },
      { status: 500 }
    )
  }
}
