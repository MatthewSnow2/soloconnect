import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { prisma } from '@/lib/db'
import { buildCoachSystemPrompt } from '@/lib/coach-prompt'
import { MAX_FILE_SIZE_BYTES, MAX_RECORDING_DURATION_MS } from '@/lib/audio-recorder'
import { checkTurnLimit } from '@/lib/coach-cost'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const session = await getServerSession()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'Voice coach is not configured' },
        { status: 503 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Verify session
    const voiceSession = await prisma.voiceSession.findUnique({
      where: { id: params.sessionId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!voiceSession) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    if (voiceSession.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (voiceSession.status !== 'active') {
      return NextResponse.json(
        { error: 'Session is no longer active' },
        { status: 400 }
      )
    }

    // Check turn limit
    const turnCheck = await checkTurnLimit(params.sessionId)
    if (!turnCheck.allowed) {
      // Auto-end session at max turns
      await prisma.voiceSession.update({
        where: { id: params.sessionId },
        data: { status: 'completed' },
      })
      return NextResponse.json(
        {
          error: turnCheck.warning,
          sessionEnded: true,
        },
        { status: 429 }
      )
    }

    // Detect content type to determine text vs audio input
    const contentType = request.headers.get('content-type') || ''
    const isAudioUpload = contentType.includes('multipart/form-data')

    let userText: string

    if (isAudioUpload) {
      // Audio input path: transcribe first
      if (!process.env.OPENAI_API_KEY) {
        return NextResponse.json(
          { error: 'Voice transcription is not configured' },
          { status: 503 }
        )
      }

      const formData = await request.formData()
      const audioFile = formData.get('audio') as File | null

      if (!audioFile) {
        return NextResponse.json(
          { error: 'No audio file provided' },
          { status: 400 }
        )
      }

      if (audioFile.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: 'Audio file too large' },
          { status: 413 }
        )
      }

      const durationMs = formData.get('durationMs')
      if (durationMs && Number(durationMs) > MAX_RECORDING_DURATION_MS) {
        return NextResponse.json(
          { error: 'Recording too long' },
          { status: 413 }
        )
      }

      // Transcribe with Whisper
      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-1',
        language: 'en',
      })

      userText = transcription.text

      if (!userText.trim()) {
        return NextResponse.json(
          { error: 'Could not understand audio. Please try again.' },
          { status: 400 }
        )
      }

      // Stream response for audio turns
      return streamVoiceTurn(
        params.sessionId,
        user,
        voiceSession,
        userText.trim(),
        turnCheck.warning
      )
    } else {
      // Text input path
      const body = await request.json()
      const { text } = body

      if (!text || typeof text !== 'string' || text.trim().length === 0) {
        return NextResponse.json(
          { error: 'Text is required' },
          { status: 400 }
        )
      }

      userText = text.trim()

      // For text turns, return simple JSON (no streaming needed)
      return handleTextTurn(
        params.sessionId,
        user,
        voiceSession,
        userText,
        turnCheck.warning
      )
    }
  } catch (error) {
    console.error('Turn processing error:', error)

    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: 'Coach is temporarily unavailable. Please try again.' },
        { status: 502 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to process turn' },
      { status: 500 }
    )
  }
}

async function handleTextTurn(
  sessionId: string,
  user: { id: string; name: string | null },
  voiceSession: { messages: Array<{ role: string; content: string }> },
  text: string,
  turnWarning?: string
) {
  // Save user message
  const userMessage = await prisma.voiceMessage.create({
    data: {
      sessionId,
      role: 'user',
      content: text,
    },
  })

  // Fetch journal entries for context
  const recentEntries = await prisma.entry.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { prompt: true, content: true, mood: true, createdAt: true },
  })

  const systemPrompt = buildCoachSystemPrompt({
    userName: user.name,
    recentEntries,
  })

  const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [
    ...voiceSession.messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: text },
  ]

  const claudeResponse = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 300,
    system: systemPrompt,
    messages,
  })

  const responseText =
    claudeResponse.content[0].type === 'text'
      ? claudeResponse.content[0].text
      : ''

  const tokenCount =
    (claudeResponse.usage?.input_tokens || 0) +
    (claudeResponse.usage?.output_tokens || 0)

  const assistantMessage = await prisma.voiceMessage.create({
    data: {
      sessionId,
      role: 'assistant',
      content: responseText,
      tokenCount,
    },
  })

  return NextResponse.json({
    userMessage,
    assistantMessage,
    ...(turnWarning ? { warning: turnWarning } : {}),
  })
}

async function streamVoiceTurn(
  sessionId: string,
  user: { id: string; name: string | null },
  voiceSession: { messages: Array<{ role: string; content: string }> },
  transcribedText: string,
  _turnWarning?: string
) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // 1. Send transcription
        controller.enqueue(
          encoder.encode(
            JSON.stringify({ type: 'transcription', text: transcribedText }) + '\n'
          )
        )

        // Save user message
        await prisma.voiceMessage.create({
          data: {
            sessionId,
            role: 'user',
            content: transcribedText,
          },
        })

        // 2. Get Claude response
        const recentEntries = await prisma.entry.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { prompt: true, content: true, mood: true, createdAt: true },
        })

        const systemPrompt = buildCoachSystemPrompt({
          userName: user.name,
          recentEntries,
        })

        const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [
          ...voiceSession.messages.map((m) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          })),
          { role: 'user', content: transcribedText },
        ]

        const claudeResponse = await anthropic.messages.create({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 300,
          system: systemPrompt,
          messages,
        })

        const responseText =
          claudeResponse.content[0].type === 'text'
            ? claudeResponse.content[0].text
            : ''

        const tokenCount =
          (claudeResponse.usage?.input_tokens || 0) +
          (claudeResponse.usage?.output_tokens || 0)

        // Send response text
        controller.enqueue(
          encoder.encode(
            JSON.stringify({ type: 'response', text: responseText }) + '\n'
          )
        )

        // Save assistant message
        const assistantMsg = await prisma.voiceMessage.create({
          data: {
            sessionId,
            role: 'assistant',
            content: responseText,
            tokenCount,
          },
        })

        // 3. Send audio URL
        controller.enqueue(
          encoder.encode(
            JSON.stringify({
              type: 'audio',
              url: `/api/coach/audio/${assistantMsg.id}`,
            }) + '\n'
          )
        )

        // 4. Done
        controller.enqueue(
          encoder.encode(JSON.stringify({ type: 'done' }) + '\n')
        )

        controller.close()
      } catch (error) {
        console.error('Stream error:', error)
        controller.enqueue(
          encoder.encode(
            JSON.stringify({ type: 'error', error: 'Something went wrong' }) + '\n'
          )
        )
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
    },
  })
}
