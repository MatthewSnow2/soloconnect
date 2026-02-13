import { describe, it, expect, vi } from 'vitest'

// Mock prisma
vi.mock('@/lib/db', () => ({
  prisma: {
    voiceMessage: {
      count: vi.fn().mockResolvedValue(0),
    },
    voiceSession: {
      count: vi.fn().mockResolvedValue(0),
      updateMany: vi.fn().mockResolvedValue({ count: 0 }),
    },
  },
}))

import {
  MAX_TURNS_PER_SESSION,
  MAX_SESSIONS_PER_DAY,
  MAX_AUDIO_SECONDS,
  TURN_WARNING_THRESHOLD,
  estimateSessionCost,
  checkTurnLimit,
  checkDailyLimit,
  cleanupStaleSessions,
} from '@/lib/coach-cost'
import { prisma } from '@/lib/db'

describe('Coach Cost Controls', () => {
  describe('Constants', () => {
    it('should have reasonable turn limit', () => {
      expect(MAX_TURNS_PER_SESSION).toBe(20)
    })

    it('should have reasonable daily session limit', () => {
      expect(MAX_SESSIONS_PER_DAY).toBe(3)
    })

    it('should have max audio duration', () => {
      expect(MAX_AUDIO_SECONDS).toBe(120)
    })

    it('should warn before hitting turn limit', () => {
      expect(TURN_WARNING_THRESHOLD).toBe(15)
      expect(TURN_WARNING_THRESHOLD).toBeLessThan(MAX_TURNS_PER_SESSION)
    })
  })

  describe('estimateSessionCost', () => {
    it('should return 0 for 0 turns', () => {
      const cost = estimateSessionCost(0)
      expect(cost).toBe(0)
    })

    it('should increase linearly with turns', () => {
      const cost5 = estimateSessionCost(5)
      const cost10 = estimateSessionCost(10)
      expect(cost10).toBeCloseTo(cost5 * 2, 5)
    })

    it('should accept custom avg audio seconds', () => {
      const costShort = estimateSessionCost(10, 5)
      const costLong = estimateSessionCost(10, 30)
      expect(costLong).toBeGreaterThan(costShort)
    })

    it('should estimate a 20-turn session under $0.20', () => {
      const cost = estimateSessionCost(20)
      expect(cost).toBeLessThan(0.20)
    })

    it('should estimate a single turn under $0.01', () => {
      const cost = estimateSessionCost(1)
      expect(cost).toBeLessThan(0.01)
    })
  })

  describe('checkTurnLimit', () => {
    it('should allow turns when under limit', async () => {
      vi.mocked(prisma.voiceMessage.count).mockResolvedValueOnce(5)
      const result = await checkTurnLimit('session-1')
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(15)
      expect(result.warning).toBeUndefined()
    })

    it('should warn at threshold', async () => {
      vi.mocked(prisma.voiceMessage.count).mockResolvedValueOnce(TURN_WARNING_THRESHOLD)
      const result = await checkTurnLimit('session-1')
      expect(result.allowed).toBe(true)
      expect(result.warning).toBeDefined()
      expect(result.remaining).toBe(MAX_TURNS_PER_SESSION - TURN_WARNING_THRESHOLD)
    })

    it('should block at max turns', async () => {
      vi.mocked(prisma.voiceMessage.count).mockResolvedValueOnce(MAX_TURNS_PER_SESSION)
      const result = await checkTurnLimit('session-1')
      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
      expect(result.warning).toBeDefined()
    })

    it('should block when over max turns', async () => {
      vi.mocked(prisma.voiceMessage.count).mockResolvedValueOnce(MAX_TURNS_PER_SESSION + 5)
      const result = await checkTurnLimit('session-1')
      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
    })

    it('should count only user messages', async () => {
      vi.mocked(prisma.voiceMessage.count).mockResolvedValueOnce(3)
      await checkTurnLimit('session-1')
      expect(prisma.voiceMessage.count).toHaveBeenCalledWith({
        where: {
          sessionId: 'session-1',
          role: 'user',
        },
      })
    })
  })

  describe('checkDailyLimit', () => {
    it('should allow sessions when under limit', async () => {
      vi.mocked(prisma.voiceSession.count).mockResolvedValueOnce(1)
      const result = await checkDailyLimit('user-1')
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(2)
    })

    it('should block at max sessions per day', async () => {
      vi.mocked(prisma.voiceSession.count).mockResolvedValueOnce(MAX_SESSIONS_PER_DAY)
      const result = await checkDailyLimit('user-1')
      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
    })

    it('should never return negative remaining', async () => {
      vi.mocked(prisma.voiceSession.count).mockResolvedValueOnce(MAX_SESSIONS_PER_DAY + 10)
      const result = await checkDailyLimit('user-1')
      expect(result.remaining).toBe(0)
    })

    it('should query sessions created today', async () => {
      vi.mocked(prisma.voiceSession.count).mockResolvedValueOnce(0)
      await checkDailyLimit('user-1')
      expect(prisma.voiceSession.count).toHaveBeenCalledWith({
        where: {
          userId: 'user-1',
          createdAt: { gte: expect.any(Date) },
        },
      })
    })
  })

  describe('cleanupStaleSessions', () => {
    it('should return count of cleaned sessions', async () => {
      vi.mocked(prisma.voiceSession.updateMany).mockResolvedValueOnce({ count: 2 })
      const cleaned = await cleanupStaleSessions('user-1')
      expect(cleaned).toBe(2)
    })

    it('should return 0 when no stale sessions', async () => {
      vi.mocked(prisma.voiceSession.updateMany).mockResolvedValueOnce({ count: 0 })
      const cleaned = await cleanupStaleSessions('user-1')
      expect(cleaned).toBe(0)
    })

    it('should set stale sessions to abandoned status', async () => {
      vi.mocked(prisma.voiceSession.updateMany).mockResolvedValueOnce({ count: 1 })
      await cleanupStaleSessions('user-1')
      expect(prisma.voiceSession.updateMany).toHaveBeenCalledWith({
        where: {
          userId: 'user-1',
          status: 'active',
          updatedAt: { lt: expect.any(Date) },
        },
        data: {
          status: 'abandoned',
        },
      })
    })
  })
})
