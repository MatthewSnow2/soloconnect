'use client'

import { useEffect, useRef } from 'react'

interface AudioWaveformProps {
  analyser: AnalyserNode | null
  isActive: boolean
}

const BAR_COUNT = 20
const BAR_WIDTH = 3
const BAR_GAP = 2
const MIN_HEIGHT = 2
const MAX_HEIGHT = 40

export function AudioWaveform({ analyser, isActive }: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !isActive) {
      // Draw idle state
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) drawIdleBars(ctx, canvas.width, canvas.height)
      }
      return
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dataArray = analyser
      ? new Uint8Array(analyser.frequencyBinCount)
      : null

    function draw() {
      if (!ctx || !canvas) return
      animationRef.current = requestAnimationFrame(draw)

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      if (analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray)

        const totalWidth = BAR_COUNT * (BAR_WIDTH + BAR_GAP) - BAR_GAP
        const startX = (canvas.width - totalWidth) / 2

        for (let i = 0; i < BAR_COUNT; i++) {
          // Sample evenly across the frequency data
          const dataIndex = Math.floor((i / BAR_COUNT) * dataArray.length)
          const value = dataArray[dataIndex] / 255
          const barHeight = Math.max(MIN_HEIGHT, value * MAX_HEIGHT)

          const x = startX + i * (BAR_WIDTH + BAR_GAP)
          const y = (canvas.height - barHeight) / 2

          ctx.fillStyle = '#cb4a3c' // primary-600
          ctx.beginPath()
          ctx.roundRect(x, y, BAR_WIDTH, barHeight, 1.5)
          ctx.fill()
        }
      } else {
        // Animated idle bars when no analyser available
        drawAnimatedBars(ctx, canvas.width, canvas.height)
      }
    }

    draw()

    return () => {
      cancelAnimationFrame(animationRef.current)
    }
  }, [analyser, isActive])

  return (
    <canvas
      ref={canvasRef}
      width={200}
      height={60}
      className="mx-auto"
      aria-hidden="true"
    />
  )
}

function drawIdleBars(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.clearRect(0, 0, width, height)
  const totalWidth = BAR_COUNT * (BAR_WIDTH + BAR_GAP) - BAR_GAP
  const startX = (width - totalWidth) / 2

  for (let i = 0; i < BAR_COUNT; i++) {
    const x = startX + i * (BAR_WIDTH + BAR_GAP)
    const y = (height - MIN_HEIGHT) / 2

    ctx.fillStyle = '#d6d3d1' // warmgray-300
    ctx.beginPath()
    ctx.roundRect(x, y, BAR_WIDTH, MIN_HEIGHT, 1)
    ctx.fill()
  }
}

function drawAnimatedBars(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const totalWidth = BAR_COUNT * (BAR_WIDTH + BAR_GAP) - BAR_GAP
  const startX = (width - totalWidth) / 2
  const time = Date.now() / 200

  for (let i = 0; i < BAR_COUNT; i++) {
    const value = (Math.sin(time + i * 0.5) + 1) / 2
    const barHeight = Math.max(MIN_HEIGHT, value * MAX_HEIGHT * 0.4)

    const x = startX + i * (BAR_WIDTH + BAR_GAP)
    const y = (height - barHeight) / 2

    ctx.fillStyle = '#cb4a3c' // primary-600
    ctx.beginPath()
    ctx.roundRect(x, y, BAR_WIDTH, barHeight, 1.5)
    ctx.fill()
  }
}
