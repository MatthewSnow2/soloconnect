/**
 * Cost controls and limits for the Voice Coach feature.
 * Prevents runaway API costs with per-session and per-day limits.
 */

import { prisma } from '@/lib/db'

// Limits
export const MAX_TURNS_PER_SESSION = 20
export const MAX_SESSIONS_PER_DAY = 3
export const MAX_AUDIO_SECONDS = 120
export const TURN_WARNING_THRESHOLD = 15

// Cost estimates (USD)
const COST_PER_WHISPER_MINUTE = 0.006
const COST_PER_CLAUDE_TURN = 0.003
const COST_PER_TTS_1K_CHARS = 0.015
const AVG_RESPONSE_CHARS = 200

export function estimateSessionCost(
  turns: number,
  avgAudioSeconds: number = 15
): number {
  const whisperCost = turns * (avgAudioSeconds / 60) * COST_PER_WHISPER_MINUTE
  const claudeCost = turns * COST_PER_CLAUDE_TURN
  const ttsCost = turns * (AVG_RESPONSE_CHARS / 1000) * COST_PER_TTS_1K_CHARS
  return whisperCost + claudeCost + ttsCost
}

export async function checkTurnLimit(
  sessionId: string
): Promise<{ allowed: boolean; remaining: number; warning?: string }> {
  const messageCount = await prisma.voiceMessage.count({
    where: {
      sessionId,
      role: 'user',
    },
  })

  const remaining = MAX_TURNS_PER_SESSION - messageCount

  if (remaining <= 0) {
    return {
      allowed: false,
      remaining: 0,
      warning: "We've reached our limit for this session. Let's wrap up with what matters most.",
    }
  }

  if (messageCount >= TURN_WARNING_THRESHOLD) {
    return {
      allowed: true,
      remaining,
      warning: `We're getting close to wrapping up — what's the most important thing on your mind?`,
    }
  }

  return { allowed: true, remaining }
}

export async function checkDailyLimit(
  userId: string
): Promise<{ allowed: boolean; remaining: number }> {
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const sessionsToday = await prisma.voiceSession.count({
    where: {
      userId,
      createdAt: { gte: todayStart },
    },
  })

  const remaining = MAX_SESSIONS_PER_DAY - sessionsToday

  return {
    allowed: remaining > 0,
    remaining: Math.max(0, remaining),
  }
}

export async function cleanupStaleSessions(userId: string): Promise<number> {
  const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000)

  const result = await prisma.voiceSession.updateMany({
    where: {
      userId,
      status: 'active',
      updatedAt: { lt: thirtyMinutesAgo },
    },
    data: {
      status: 'abandoned',
    },
  })

  return result.count
}
