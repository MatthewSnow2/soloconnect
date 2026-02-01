// Daily connection prompts - casual, not clinical
// Categories: connection, appreciation, dreams, memories, growth

export interface Prompt {
  id: string
  text: string
  category: 'connection' | 'appreciation' | 'dreams' | 'memories' | 'growth'
  followUp?: string
}

export const dailyPrompts: Prompt[] = [
  // Connection
  {
    id: 'conn-1',
    text: "What's something small your partner did recently that you noticed but didn't mention?",
    category: 'connection',
    followUp: "Why do you think you didn't bring it up?"
  },
  {
    id: 'conn-2',
    text: "When did you last feel really connected to your partner? What was happening?",
    category: 'connection'
  },
  {
    id: 'conn-3',
    text: "What's one thing you wish your partner understood about your day-to-day life?",
    category: 'connection'
  },
  {
    id: 'conn-4',
    text: "If you could spend an uninterrupted hour with your partner right now, what would you want to do?",
    category: 'connection'
  },
  {
    id: 'conn-5',
    text: "What topic have you been avoiding talking about? Why?",
    category: 'connection'
  },
  
  // Appreciation
  {
    id: 'appr-1',
    text: "What's something your partner does that makes your life easier that they might not realize?",
    category: 'appreciation'
  },
  {
    id: 'appr-2',
    text: "Think of a hard time you went through together. What did your partner do that helped?",
    category: 'appreciation'
  },
  {
    id: 'appr-3',
    text: "What's a quality your partner has that you wish you had more of?",
    category: 'appreciation'
  },
  {
    id: 'appr-4',
    text: "When was the last time your partner made you laugh? What happened?",
    category: 'appreciation'
  },
  {
    id: 'appr-5',
    text: "What's something your partner is better at than you? How do you feel about that?",
    category: 'appreciation'
  },
  
  // Dreams
  {
    id: 'dream-1',
    text: "Where do you see your relationship in 5 years? Does your partner know this vision?",
    category: 'dreams'
  },
  {
    id: 'dream-2',
    text: "What's something you'd love to experience together that you haven't yet?",
    category: 'dreams'
  },
  {
    id: 'dream-3',
    text: "If money wasn't an issue, what would your ideal weekend together look like?",
    category: 'dreams'
  },
  {
    id: 'dream-4',
    text: "What's a goal you have that you haven't shared with your partner yet?",
    category: 'dreams'
  },
  {
    id: 'dream-5',
    text: "What tradition would you like to start together?",
    category: 'dreams'
  },
  
  // Memories
  {
    id: 'mem-1',
    text: "What moment from early in your relationship do you think about often?",
    category: 'memories'
  },
  {
    id: 'mem-2',
    text: "What's a challenge you overcame together that made you stronger?",
    category: 'memories'
  },
  {
    id: 'mem-3',
    text: "When did you first realize this relationship was different from others?",
    category: 'memories'
  },
  {
    id: 'mem-4',
    text: "What's your favorite trip or adventure you've had together?",
    category: 'memories'
  },
  {
    id: 'mem-5',
    text: "What's something funny that happened early on that you still joke about?",
    category: 'memories'
  },
  
  // Growth
  {
    id: 'grow-1',
    text: "What's one thing you could do differently to be a better partner?",
    category: 'growth'
  },
  {
    id: 'grow-2',
    text: "What pattern in your relationship would you like to change?",
    category: 'growth'
  },
  {
    id: 'grow-3',
    text: "How do you typically react when you're hurt? Is that working for you?",
    category: 'growth'
  },
  {
    id: 'grow-4',
    text: "What have you learned about yourself through this relationship?",
    category: 'growth'
  },
  {
    id: 'grow-5',
    text: "What's something your partner has asked you to work on? How's that going?",
    category: 'growth'
  },
  
  // Additional prompts
  {
    id: 'conn-6',
    text: "What's the last thing that frustrated you about your partner that you let go?",
    category: 'connection'
  },
  {
    id: 'appr-6',
    text: "What would your life be missing if your partner wasn't in it?",
    category: 'appreciation'
  },
  {
    id: 'grow-6',
    text: "What's a conversation you keep having that never gets resolved?",
    category: 'growth'
  },
  {
    id: 'conn-7',
    text: "When do you feel most supported by your partner?",
    category: 'connection'
  },
  {
    id: 'dream-6',
    text: "What's something you've given up on that you'd like to revisit?",
    category: 'dreams'
  },
]

export function getTodaysPrompt(): Prompt {
  // Use date to get consistent daily prompt
  const today = new Date()
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  )
  const index = dayOfYear % dailyPrompts.length
  return dailyPrompts[index]
}

export function getRandomPrompt(excludeId?: string): Prompt {
  const available = excludeId 
    ? dailyPrompts.filter(p => p.id !== excludeId)
    : dailyPrompts
  return available[Math.floor(Math.random() * available.length)]
}

export function getPromptsByCategory(category: Prompt['category']): Prompt[] {
  return dailyPrompts.filter(p => p.category === category)
}
