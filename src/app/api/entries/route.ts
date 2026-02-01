import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/db'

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

    const entries = await prisma.entry.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    return NextResponse.json({ entries })
  } catch (error) {
    console.error('Get entries error:', error)
    return NextResponse.json({ error: 'Failed to fetch entries' }, { status: 500 })
  }
}

export async function POST(request: Request) {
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

    const { prompt, content, mood, topics } = await request.json()

    if (!prompt || !content) {
      return NextResponse.json(
        { error: 'Prompt and content are required' },
        { status: 400 }
      )
    }

    const entry = await prisma.entry.create({
      data: {
        userId: user.id,
        prompt,
        content,
        mood: mood || 3,
        topics: JSON.stringify(topics || []),
      },
    })

    return NextResponse.json({ entry })
  } catch (error) {
    console.error('Create entry error:', error)
    return NextResponse.json({ error: 'Failed to save entry' }, { status: 500 })
  }
}
