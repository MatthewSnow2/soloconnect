import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/db'
import { checkDailyLimit, cleanupStaleSessions } from '@/lib/coach-cost'

export async function POST() {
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

    // Cleanup stale sessions before checking limits
    await cleanupStaleSessions(user.id)

    // Check for existing active session — only one at a time
    const existingActive = await prisma.voiceSession.findFirst({
      where: { userId: user.id, status: 'active' },
    })

    if (existingActive) {
      return NextResponse.json(
        { error: 'You already have an active session', session: existingActive },
        { status: 409 }
      )
    }

    // Enforce daily session limit
    const dailyCheck = await checkDailyLimit(user.id)
    if (!dailyCheck.allowed) {
      return NextResponse.json(
        {
          error: "You've reached your daily session limit. Come back tomorrow for more coaching.",
          remaining: dailyCheck.remaining,
        },
        { status: 429 }
      )
    }

    const voiceSession = await prisma.voiceSession.create({
      data: {
        userId: user.id,
      },
    })

    return NextResponse.json({
      session: voiceSession,
      remaining: dailyCheck.remaining - 1,
    })
  } catch (error) {
    console.error('Create session error:', error)
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
  }
}

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const sessions = await prisma.voiceSession.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        _count: { select: { messages: true } },
      },
    })

    return NextResponse.json({ sessions })
  } catch (error) {
    console.error('List sessions error:', error)
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 })
  }
}
