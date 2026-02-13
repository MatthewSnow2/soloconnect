import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import Anthropic from '@anthropic-ai/sdk'
import { prisma } from '@/lib/db'
import { buildSessionTitlePrompt } from '@/lib/coach-prompt'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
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

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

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

    // Parse optional mood from request body
    let mood: number | undefined
    try {
      const body = await request.json()
      if (body.mood && typeof body.mood === 'number' && body.mood >= 1 && body.mood <= 5) {
        mood = body.mood
      }
    } catch {
      // Body is optional
    }

    // Generate title from conversation
    let title = 'Untitled Session'
    if (voiceSession.messages.length > 0 && process.env.ANTHROPIC_API_KEY) {
      try {
        const titlePrompt = buildSessionTitlePrompt(voiceSession.messages)
        const titleResponse = await anthropic.messages.create({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 50,
          messages: [{ role: 'user', content: titlePrompt }],
        })

        if (titleResponse.content[0].type === 'text') {
          title = titleResponse.content[0].text.trim()
        }
      } catch {
        // Title generation is non-critical
      }
    }

    // Update session
    const updatedSession = await prisma.voiceSession.update({
      where: { id: params.sessionId },
      data: {
        status: 'completed',
        title,
        ...(mood !== undefined ? { mood } : {}),
      },
    })

    return NextResponse.json({ session: updatedSession })
  } catch (error) {
    console.error('End session error:', error)
    return NextResponse.json({ error: 'Failed to end session' }, { status: 500 })
  }
}
