'use client'

export type CoachState = 'ready' | 'listening' | 'understanding' | 'thinking' | 'speaking'

interface CoachStatusProps {
  state: CoachState
}

const stateConfig: Record<CoachState, { label: string; color: string }> = {
  ready: { label: 'Ready to listen', color: 'bg-warmgray-300' },
  listening: { label: 'Listening...', color: 'bg-red-400' },
  understanding: { label: 'Understanding...', color: 'bg-amber-400' },
  thinking: { label: 'Thinking...', color: 'bg-primary-400' },
  speaking: { label: 'Speaking...', color: 'bg-green-400' },
}

export function CoachStatus({ state }: CoachStatusProps) {
  const config = stateConfig[state]

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${config.color} ${state !== 'ready' ? 'animate-pulse' : ''}`} />
      <span className="text-xs text-warmgray-500">{config.label}</span>
    </div>
  )
}
