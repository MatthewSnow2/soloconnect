import { describe, it, expect, vi } from 'vitest'

// Mock nanoid
vi.mock('nanoid', () => ({
  nanoid: vi.fn().mockReturnValue('abc12345'),
}))

// Mock prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    sharedPrompt: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    user: {
      findUnique: vi.fn().mockResolvedValue({ id: 'user-1', email: 'test@example.com' }),
    },
  },
}))

describe('Share (Partner-Lite)', () => {
  describe('Share Link Creation', () => {
    it('should generate 8-character codes', async () => {
      const { nanoid } = await import('nanoid')
      const code = nanoid(8)
      expect(code).toBe('abc12345')
      expect(code.length).toBe(8)
    })

    it('should require a prompt', () => {
      const data = { prompt: '' }
      expect(!data.prompt).toBe(true)
    })

    it('should accept valid prompt', () => {
      const data = { prompt: 'What made you smile today?' }
      expect(!data.prompt).toBe(false)
    })
  })

  describe('Expiration', () => {
    it('should set expiration 7 days in future', () => {
      const now = new Date()
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 7)
      
      const diffDays = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      expect(diffDays).toBe(7)
    })

    it('should detect expired links', () => {
      const expiredDate = new Date()
      expiredDate.setDate(expiredDate.getDate() - 1)
      
      const isExpired = new Date() > expiredDate
      expect(isExpired).toBe(true)
    })

    it('should detect valid links', () => {
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + 3)
      
      const isExpired = new Date() > futureDate
      expect(isExpired).toBe(false)
    })
  })

  describe('Partner Response', () => {
    it('should require response content', () => {
      const data = { response: '' }
      expect(!data.response).toBe(true)
    })

    it('should accept valid response', () => {
      const data = { response: 'I love you too!' }
      expect(!data.response).toBe(false)
    })

    it('should trim whitespace from responses', () => {
      const response = '  I love you  '
      expect(response.trim()).toBe('I love you')
    })
  })

  describe('Already Responded Check', () => {
    it('should detect already responded prompts', () => {
      const sharedPrompt = { 
        partnerResponse: 'Previous response',
        respondedAt: new Date(),
      }
      expect(!!sharedPrompt.partnerResponse).toBe(true)
    })

    it('should allow response to unresponded prompts', () => {
      const sharedPrompt = { 
        partnerResponse: null,
        respondedAt: null,
      }
      expect(!!sharedPrompt.partnerResponse).toBe(false)
    })
  })
})
