'use client'

import { useCallback, useRef, useEffect } from 'react'

export type RecordButtonState = 'idle' | 'recording' | 'processing'

interface RecordButtonProps {
  state: RecordButtonState
  onRecordStart: () => void
  onRecordStop: () => void
  disabled?: boolean
  permissionDenied?: boolean
}

export function RecordButton({
  state,
  onRecordStart,
  onRecordStop,
  disabled = false,
  permissionDenied = false,
}: RecordButtonProps) {
  const isHolding = useRef(false)

  const handlePointerDown = useCallback(() => {
    if (disabled || state !== 'idle') return
    isHolding.current = true
    onRecordStart()
  }, [disabled, state, onRecordStart])

  const handlePointerUp = useCallback(() => {
    if (!isHolding.current || state !== 'recording') return
    isHolding.current = false
    onRecordStop()
  }, [state, onRecordStop])

  // Stop recording if pointer leaves the button area
  const handlePointerLeave = useCallback(() => {
    if (isHolding.current && state === 'recording') {
      isHolding.current = false
      onRecordStop()
    }
  }, [state, onRecordStop])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isHolding.current = false
    }
  }, [])

  if (permissionDenied) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="w-20 h-20 rounded-full bg-warmgray-100 flex items-center justify-center">
          <MicOffIcon />
        </div>
        <p className="text-sm text-warmgray-500 text-center max-w-[200px]">
          Microphone access denied. Check your browser settings to enable it.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onContextMenu={(e) => e.preventDefault()}
        disabled={disabled || state === 'processing'}
        className={`
          w-20 h-20 rounded-full flex items-center justify-center
          transition-all duration-200 select-none touch-none
          ${state === 'idle' ? 'bg-primary-600 hover:bg-primary-700 active:scale-95' : ''}
          ${state === 'recording' ? 'bg-red-500 animate-pulse scale-110' : ''}
          ${state === 'processing' ? 'bg-warmgray-300 cursor-wait' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        aria-label={
          state === 'idle'
            ? 'Hold to record'
            : state === 'recording'
              ? 'Release to stop'
              : 'Processing...'
        }
      >
        {state === 'processing' ? <SpinnerIcon /> : <MicIcon />}
      </button>
      <span className="text-xs text-warmgray-500">
        {state === 'idle' && 'Hold to talk'}
        {state === 'recording' && 'Release to send'}
        {state === 'processing' && 'Processing...'}
      </span>
    </div>
  )
}

function MicIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="white"
      className="w-8 h-8"
    >
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
    </svg>
  )
}

function MicOffIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-8 h-8 text-warmgray-400"
    >
      <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z" />
    </svg>
  )
}

function SpinnerIcon() {
  return (
    <svg
      className="w-8 h-8 animate-spin text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}
