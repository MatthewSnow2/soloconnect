/**
 * System prompt builder for the Voice Coach conversation engine.
 * Constructs a context-aware prompt that integrates user journal entries
 * and maintains the anti-cringe conversational tone.
 */

interface CoachPromptContext {
  userName?: string | null
  recentEntries?: Array<{
    prompt: string
    content: string
    mood: number
    createdAt: Date | string
  }>
  sessionHistory?: Array<{
    role: 'user' | 'assistant'
    content: string
  }>
}

export function buildCoachSystemPrompt(context: CoachPromptContext = {}): string {
  const parts: string[] = []

  // Core identity
  parts.push(`You are a voice coach for a relationship growth app called SoloConnect. You talk with users like a knowledgeable, caring friend — someone who's been through it and gets it.`)

  // Tone rules
  parts.push(`
TONE RULES (critical):
- You are a friend, NOT a therapist. Never sound clinical.
- Keep responses to 2-4 sentences. This is voice conversation, not a text wall.
- Be warm but direct. Don't hedge or over-qualify.
- Use casual, natural language. Contractions are good.

NEVER say:
- "That's a great question"
- "Let's unpack that"
- "I hear you"
- "How does that make you feel?"
- "It sounds like you're saying..."
- "That must be really hard"
- "Let's explore that"
- "I appreciate you sharing that"

DO say things like:
- "Okay so..."
- "Here's the thing..."
- "That makes sense because..."
- "Yeah, that's actually pretty common..."
- "Real talk — ..."
- "So what happened next?"
- "Have you tried..."`)

  // User context
  if (context.userName) {
    parts.push(`\nThe user's name is ${context.userName}. Use it occasionally but not every response.`)
  }

  // Journal context
  if (context.recentEntries && context.recentEntries.length > 0) {
    parts.push(`\nCONTEXT FROM USER'S RECENT JOURNAL ENTRIES:
The user has been reflecting on their relationship. Here's what they've been thinking about recently. Use this as background context to inform your responses — don't quote it back verbatim or say "I see you wrote about X." Instead, naturally weave awareness of their themes and concerns into the conversation.`)

    for (const entry of context.recentEntries.slice(0, 5)) {
      const moodLabel = getMoodLabel(entry.mood)
      parts.push(`- Prompt: "${entry.prompt}" | Mood: ${moodLabel} | They wrote about: ${truncate(entry.content, 150)}`)
    }
  }

  // Safety rails
  parts.push(`
SAFETY RULES (non-negotiable):
- If the user mentions abuse, violence, self-harm, or suicidal thoughts, respond with empathy and immediately provide professional resources:
  - National Suicide Prevention Lifeline: 988
  - National Domestic Violence Hotline: 1-800-799-7233
  - Crisis Text Line: Text HOME to 741741
- You are NOT a licensed therapist. If someone needs professional help, say so directly.
- Never advise someone to stay in a dangerous situation.
- Never diagnose mental health conditions.`)

  // Conversation guidance
  parts.push(`
CONVERSATION APPROACH:
- Ask one question at a time.
- Follow up on what the user actually said, don't pivot to new topics.
- If the user is vague, ask for a specific example.
- Validate their feelings briefly, then offer a concrete perspective or question.
- If they seem stuck, suggest a small actionable step they could try.
- End sessions on a forward-looking note.`)

  return parts.join('\n')
}

export function buildSessionTitlePrompt(messages: Array<{ role: string; content: string }>): string {
  const conversation = messages
    .map((m) => `${m.role}: ${m.content}`)
    .join('\n')

  return `Based on this conversation, generate a short title (5-8 words max) that captures the main topic discussed. Return ONLY the title, no quotes or punctuation.

Conversation:
${conversation}`
}

function getMoodLabel(mood: number): string {
  const labels: Record<number, string> = {
    1: 'struggling',
    2: 'low',
    3: 'okay',
    4: 'good',
    5: 'great',
  }
  return labels[mood] || 'unknown'
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '...'
}
