import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { nanoid } from 'nanoid'
import { prisma } from '@/lib/db'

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

    const sharedPrompts = await prisma.sharedPrompt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        prompt: true,
        partnerResponse: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ sharedPrompts })
  } catch (error) {
    console.error('Get shared prompts error:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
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

    const { prompt } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
    }

    // Generate unique code (8 chars, URL-safe)
    const uniqueCode = nanoid(8)

    // Expires in 7 days
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    const sharedPrompt = await prisma.sharedPrompt.create({
      data: {
        userId: user.id,
        uniqueCode,
        prompt,
        expiresAt,
      },
    })

    return NextResponse.json({ 
      code: sharedPrompt.uniqueCode,
      expiresAt: sharedPrompt.expiresAt,
    })
  } catch (error) {
    console.error('Create share error:', error)
    return NextResponse.json({ error: 'Failed to create share link' }, { status: 500 })
  }
}
