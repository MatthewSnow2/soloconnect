import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/db'
import { MAX_SESSIONS_PER_DAY, MAX_TURNS_PER_SESSION } from '@/lib/coach-cost'

export async function GET() {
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

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    // Count sessions today
    const sessionsToday = await prisma.voiceSession.count({
      where: {
        userId: user.id,
        createdAt: { gte: todayStart },
      },
    })

    // Count turns in active session (if any)
    const activeSession = await prisma.voiceSession.findFirst({
      where: { userId: user.id, status: 'active' },
      include: {
        _count: { select: { messages: true } },
      },
    })

    const turnsThisSession = activeSession
      ? Math.floor(activeSession._count.messages / 2) // user + assistant pairs
      : 0

    // Total stats
    const totalSessions = await prisma.voiceSession.count({
      where: { userId: user.id },
    })

    const totalTurns = await prisma.voiceMessage.count({
      where: {
        session: { userId: user.id },
        role: 'user',
      },
    })

    return NextResponse.json({
      sessionsToday,
      maxSessionsPerDay: MAX_SESSIONS_PER_DAY,
      turnsThisSession,
      maxTurnsPerSession: MAX_TURNS_PER_SESSION,
      totalSessions,
      totalTurns,
      activeSessionId: activeSession?.id || null,
    })
  } catch (error) {
    console.error('Usage error:', error)
    return NextResponse.json({ error: 'Failed to fetch usage' }, { status: 500 })
  }
}
