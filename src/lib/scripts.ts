// Conversation preparation scripts - casual tone, research-backed structure
// These help users prepare for difficult conversations

export interface ConversationScript {
  id: string
  title: string
  description: string
  category: 'money' | 'intimacy' | 'family' | 'chores' | 'future'
  openingOptions: string[]
  keyPoints: string[]
  phrasesToAvoid: string[]
  phrasesToUse: string[]
  closingOptions: string[]
}

export const conversationScripts: ConversationScript[] = [
  {
    id: 'money-spending',
    title: 'Talking About Spending Habits',
    description: "When you need to discuss how money is being spent without starting a fight",
    category: 'money',
    openingOptions: [
      "Hey, I've been thinking about our finances and wanted to talk through some stuff with you.",
      "Can we set aside some time to look at our spending together? I want us to be on the same page.",
      "I noticed something about our budget and wanted to get your thoughts."
    ],
    keyPoints: [
      "Focus on 'our money' not 'your spending'",
      "Share your feelings without blame ('I feel anxious when...')",
      "Ask about their perspective before suggesting changes",
      "Propose looking at the numbers together"
    ],
    phrasesToAvoid: [
      "You always spend too much on...",
      "Why can't you just...",
      "I can't believe you bought...",
      "You're so irresponsible with..."
    ],
    phrasesToUse: [
      "I've been feeling worried about...",
      "Can you help me understand...",
      "What if we tried...",
      "I want us both to feel comfortable with..."
    ],
    closingOptions: [
      "Thanks for hearing me out. Can we check in on this again next week?",
      "I feel better having talked about this. What's one thing we can try?",
      "I appreciate you being open to this conversation."
    ]
  },
  {
    id: 'intimacy-frequency',
    title: 'Discussing Physical Intimacy',
    description: "When you want to talk about your physical connection without pressure or blame",
    category: 'intimacy',
    openingOptions: [
      "I've been wanting to talk about us - our physical connection. Is now a good time?",
      "I miss feeling close to you. Can we talk about that?",
      "I want to understand what's been going on with us lately."
    ],
    keyPoints: [
      "Express desire for connection, not just physical needs",
      "Ask about their experience without assuming",
      "Acknowledge that stress, health, and life affect intimacy",
      "Focus on what you both want, not what's missing"
    ],
    phrasesToAvoid: [
      "You never want to...",
      "We haven't had sex in...",
      "Don't you find me attractive anymore?",
      "Other couples our age..."
    ],
    phrasesToUse: [
      "I feel closest to you when...",
      "What makes you feel desired?",
      "Is there something I could do differently?",
      "What does feeling connected look like for you?"
    ],
    closingOptions: [
      "I'm glad we talked. No pressure - I just wanted you to know how I feel.",
      "Let's keep checking in about this. I love you.",
      "Thanks for being honest with me. We'll figure this out together."
    ]
  },
  {
    id: 'family-boundaries',
    title: 'Setting Boundaries with In-Laws',
    description: "When you need to present a united front about family involvement",
    category: 'family',
    openingOptions: [
      "I want to talk about your family - not to criticize, but because I need your help with something.",
      "Can we figure out together how to handle [specific situation] with your parents?",
      "I feel like we need to get on the same page about boundaries with family."
    ],
    keyPoints: [
      "Never attack their family directly",
      "Present it as 'us vs. the problem' not 'me vs. your family'",
      "Acknowledge what you appreciate about their family",
      "Be specific about behaviors, not general complaints"
    ],
    phrasesToAvoid: [
      "Your mother always...",
      "Your family is so...",
      "Why do you always take their side?",
      "You need to stand up to them"
    ],
    phrasesToUse: [
      "When [specific thing] happens, I feel...",
      "How can we handle this as a team?",
      "What would you need from me to make this easier?",
      "I want us to protect our relationship while..."
    ],
    closingOptions: [
      "I know this is hard. I'm not asking you to choose - I just need us to be a team.",
      "Can we agree on what we'll say if this comes up again?",
      "Thank you for hearing me. I know you love your family."
    ]
  },
  {
    id: 'chores-division',
    title: 'Redistributing Household Tasks',
    description: "When you're feeling overwhelmed by the mental load or task imbalance",
    category: 'chores',
    openingOptions: [
      "I've been feeling overwhelmed lately and I need your help figuring out our household stuff.",
      "Can we look at how we split things up? I want to find a balance that works for both of us.",
      "I need to talk about the house stuff - not to complain, but to problem-solve together."
    ],
    keyPoints: [
      "Be specific about what tasks are draining you",
      "Acknowledge what they already do",
      "Talk about mental load, not just visible tasks",
      "Look for trades, not just additions to their list"
    ],
    phrasesToAvoid: [
      "You never help with...",
      "I do everything around here",
      "It's not that hard to just...",
      "I shouldn't have to ask you to..."
    ],
    phrasesToUse: [
      "I'm struggling with keeping track of...",
      "Would you be willing to own [specific task] completely?",
      "What tasks do you actually not mind doing?",
      "Can we try a new system for a month and see how it goes?"
    ],
    closingOptions: [
      "I appreciate you being open to this. Let's try it for a few weeks.",
      "Thanks for understanding. This really helps me feel less overwhelmed.",
      "I know it's an adjustment. Can we check in on how it's going?"
    ]
  },
  {
    id: 'future-kids',
    title: 'Talking About Having Kids',
    description: "When you need to align on family planning - either way",
    category: 'future',
    openingOptions: [
      "I've been thinking about our future and wanted to talk about kids. Can we have an honest conversation?",
      "I know we've touched on this before, but I want to really understand where you're at with having children.",
      "This is important to me, and I need to know we're being honest with each other about family."
    ],
    keyPoints: [
      "This needs honesty, not what you think they want to hear",
      "Explore fears and concerns, not just yes/no",
      "Discuss timing, not just whether",
      "Acknowledge this may need multiple conversations"
    ],
    phrasesToAvoid: [
      "You promised we would...",
      "Everyone else our age is...",
      "You're being selfish by...",
      "If you loved me, you'd..."
    ],
    phrasesToUse: [
      "What scares you about it?",
      "What would need to be true for you to feel ready?",
      "I want to understand your hesitation, not change your mind.",
      "Where do you see us in 5 years?"
    ],
    closingOptions: [
      "Thank you for being honest with me. I needed to know where we really stand.",
      "Let's keep talking about this. It's too important to decide in one conversation.",
      "I hear you. Can we revisit this in [timeframe] and see how we both feel?"
    ]
  }
]

export function getScriptById(id: string): ConversationScript | undefined {
  return conversationScripts.find(s => s.id === id)
}

export function getScriptsByCategory(category: ConversationScript['category']): ConversationScript[] {
  return conversationScripts.filter(s => s.category === category)
}
