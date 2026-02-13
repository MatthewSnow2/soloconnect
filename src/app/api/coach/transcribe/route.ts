import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import OpenAI from 'openai'
import { MAX_FILE_SIZE_BYTES, MAX_RECORDING_DURATION_MS } from '@/lib/audio-recorder'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'Voice coach is not configured' },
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

    // Validate file size (Whisper limit: 25MB)
    if (audioFile.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Audio file too large. Maximum size is 25MB.' },
        { status: 413 }
      )
    }

    // Validate duration if provided
    const durationMs = formData.get('durationMs')
    if (durationMs && Number(durationMs) > MAX_RECORDING_DURATION_MS) {
      return NextResponse.json(
        { error: 'Recording too long. Maximum duration is 2 minutes.' },
        { status: 413 }
      )
    }

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'en',
    })

    return NextResponse.json({ text: transcription.text })
  } catch (error) {
    console.error('Transcription error:', error)

    if (error instanceof OpenAI.APIError) {
      return NextResponse.json(
        { error: 'Transcription service error. Please try again.' },
        { status: 502 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to transcribe audio' },
      { status: 500 }
    )
  }
}
