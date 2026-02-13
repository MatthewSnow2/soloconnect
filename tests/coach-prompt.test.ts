import { describe, it, expect } from 'vitest'
import { buildCoachSystemPrompt, buildSessionTitlePrompt } from '@/lib/coach-prompt'

describe('buildCoachSystemPrompt', () => {
  it('should return a prompt with no context', () => {
    const prompt = buildCoachSystemPrompt()
    expect(prompt).toContain('SoloConnect')
    expect(prompt).toContain('voice coach')
  })

  it('should include tone rules', () => {
    const prompt = buildCoachSystemPrompt()
    expect(prompt).toContain('TONE RULES')
    expect(prompt).toContain('friend, NOT a therapist')
    expect(prompt).toContain('2-4 sentences')
  })

  it('should include banned phrases', () => {
    const prompt = buildCoachSystemPrompt()
    expect(prompt).toContain("That's a great question")
    expect(prompt).toContain("Let's unpack that")
    expect(prompt).toContain('I hear you')
    expect(prompt).toContain('NEVER say')
  })

  it('should include preferred phrases', () => {
    const prompt = buildCoachSystemPrompt()
    expect(prompt).toContain('Okay so...')
    expect(prompt).toContain("Here's the thing...")
    expect(prompt).toContain('That makes sense because...')
    expect(prompt).toContain('DO say')
  })

  it('should include safety rails', () => {
    const prompt = buildCoachSystemPrompt()
    expect(prompt).toContain('SAFETY RULES')
    expect(prompt).toContain('988')
    expect(prompt).toContain('1-800-799-7233')
    expect(prompt).toContain('741741')
    expect(prompt).toContain('NOT a licensed therapist')
  })

  it('should include conversation approach', () => {
    const prompt = buildCoachSystemPrompt()
    expect(prompt).toContain('CONVERSATION APPROACH')
    expect(prompt).toContain('one question at a time')
  })

  it('should include user name when provided', () => {
    const prompt = buildCoachSystemPrompt({ userName: 'Alex' })
    expect(prompt).toContain('Alex')
  })

  it('should handle null user name', () => {
    const prompt = buildCoachSystemPrompt({ userName: null })
    expect(prompt).not.toContain("user's name is null")
  })

  it('should include journal entries context', () => {
    const prompt = buildCoachSystemPrompt({
      recentEntries: [
        {
          prompt: 'What made you smile today?',
          content: 'My partner surprised me with coffee this morning',
          mood: 4,
          createdAt: new Date(),
        },
      ],
    })

    expect(prompt).toContain('CONTEXT FROM USER')
    expect(prompt).toContain('What made you smile today?')
    expect(prompt).toContain('good') // mood label for 4
    expect(prompt).toContain('coffee')
    expect(prompt).toContain("don't quote it back verbatim")
  })

  it('should limit to 5 journal entries', () => {
    const entries = Array.from({ length: 10 }, (_, i) => ({
      prompt: `Prompt ${i}`,
      content: `Content ${i}`,
      mood: 3,
      createdAt: new Date(),
    }))

    const prompt = buildCoachSystemPrompt({ recentEntries: entries })
    // Should only include first 5
    expect(prompt).toContain('Prompt 0')
    expect(prompt).toContain('Prompt 4')
    expect(prompt).not.toContain('Prompt 5')
  })

  it('should truncate long entry content', () => {
    const longContent = 'x'.repeat(300)
    const prompt = buildCoachSystemPrompt({
      recentEntries: [
        { prompt: 'Test', content: longContent, mood: 3, createdAt: new Date() },
      ],
    })

    // Content should be truncated with ellipsis
    expect(prompt).toContain('...')
    // Should not contain the full 300 chars
    expect(prompt.indexOf(longContent)).toBe(-1)
  })
})

describe('buildSessionTitlePrompt', () => {
  it('should format messages into a conversation', () => {
    const messages = [
      { role: 'user', content: 'I had a fight with my partner' },
      { role: 'assistant', content: "That's tough. What happened?" },
    ]

    const prompt = buildSessionTitlePrompt(messages)
    expect(prompt).toContain('user: I had a fight with my partner')
    expect(prompt).toContain("assistant: That's tough. What happened?")
    expect(prompt).toContain('5-8 words')
  })

  it('should request only the title with no formatting', () => {
    const prompt = buildSessionTitlePrompt([
      { role: 'user', content: 'test' },
    ])

    expect(prompt).toContain('ONLY the title')
    expect(prompt).toContain('no quotes')
  })
})
