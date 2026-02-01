import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: { code: string } }
) {
  try {
    const { code } = params

    const sharedPrompt = await prisma.sharedPrompt.findUnique({
      where: { uniqueCode: code },
    })

    if (!sharedPrompt) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // Check if expired
    if (new Date() > sharedPrompt.expiresAt) {
      return NextResponse.json({ error: 'Link expired' }, { status: 404 })
    }

    return NextResponse.json({
      prompt: sharedPrompt.prompt,
      responded: !!sharedPrompt.partnerResponse,
      expired: false,
    })
  } catch (error) {
    console.error('Get share error:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: { code: string } }
) {
  try {
    const { code } = params
    const { response } = await request.json()

    if (!response) {
      return NextResponse.json({ error: 'Response is required' }, { status: 400 })
    }

    const sharedPrompt = await prisma.sharedPrompt.findUnique({
      where: { uniqueCode: code },
    })

    if (!sharedPrompt) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (new Date() > sharedPrompt.expiresAt) {
      return NextResponse.json({ error: 'Link expired' }, { status: 410 })
    }

    if (sharedPrompt.partnerResponse) {
      return NextResponse.json({ error: 'Already responded' }, { status: 400 })
    }

    await prisma.sharedPrompt.update({
      where: { uniqueCode: code },
      data: {
        partnerResponse: response,
        respondedAt: new Date(),
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Submit response error:', error)
    return NextResponse.json({ error: 'Failed to save response' }, { status: 500 })
  }
}
