import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  AudioRecorder,
  getSupportedMimeType,
  getFileExtension,
  MAX_RECORDING_DURATION_MS,
  MAX_FILE_SIZE_BYTES,
} from '@/lib/audio-recorder'

// Mock MediaRecorder
const mockStop = vi.fn()
const mockStart = vi.fn()

class MockMediaRecorder {
  state = 'inactive'
  ondataavailable: ((event: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null
  onerror: (() => void) | null = null

  static isTypeSupported(mimeType: string): boolean {
    return mimeType === 'audio/webm;codecs=opus' || mimeType === 'audio/webm'
  }

  constructor() {}

  start(_timeslice?: number) {
    this.state = 'recording'
    mockStart()
    // Simulate data available
    setTimeout(() => {
      if (this.ondataavailable) {
        this.ondataavailable({ data: new Blob(['audio-data'], { type: 'audio/webm' }) })
      }
    }, 10)
  }

  stop() {
    this.state = 'inactive'
    mockStop()
    setTimeout(() => {
      if (this.onstop) this.onstop()
    }, 10)
  }
}

// Mock navigator.mediaDevices
const mockGetUserMedia = vi.fn().mockResolvedValue({
  getTracks: () => [{ stop: vi.fn() }],
})

// Setup globals
vi.stubGlobal('MediaRecorder', MockMediaRecorder)
vi.stubGlobal('navigator', {
  mediaDevices: { getUserMedia: mockGetUserMedia },
})
vi.stubGlobal('AudioContext', vi.fn().mockImplementation(() => ({
  createMediaStreamSource: vi.fn().mockReturnValue({
    connect: vi.fn(),
  }),
  createAnalyser: vi.fn().mockReturnValue({
    fftSize: 0,
    frequencyBinCount: 128,
  }),
})))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('getSupportedMimeType', () => {
  it('should return audio/webm;codecs=opus when supported', () => {
    const mime = getSupportedMimeType()
    expect(mime).toBe('audio/webm;codecs=opus')
  })
})

describe('getFileExtension', () => {
  it('should return webm for webm MIME types', () => {
    expect(getFileExtension('audio/webm;codecs=opus')).toBe('webm')
    expect(getFileExtension('audio/webm')).toBe('webm')
  })

  it('should return mp4 for mp4 MIME types', () => {
    expect(getFileExtension('audio/mp4')).toBe('mp4')
  })
})

describe('AudioRecorder', () => {
  it('should start in idle state', () => {
    const recorder = new AudioRecorder()
    expect(recorder.state).toBe('idle')
  })

  it('should detect MIME type', () => {
    const recorder = new AudioRecorder()
    expect(recorder.mimeType).toBe('audio/webm;codecs=opus')
  })

  it('should request microphone with correct constraints', async () => {
    const recorder = new AudioRecorder()
    await recorder.start()

    expect(mockGetUserMedia).toHaveBeenCalledWith({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 16000,
      },
    })

    recorder.cancel()
  })

  it('should transition to recording state on start', async () => {
    const recorder = new AudioRecorder()
    await recorder.start()

    expect(recorder.state).toBe('recording')
    expect(mockStart).toHaveBeenCalled()

    recorder.cancel()
  })

  it('should throw if started while not idle', async () => {
    const recorder = new AudioRecorder()
    await recorder.start()

    await expect(recorder.start()).rejects.toThrow('Recorder is already active')

    recorder.cancel()
  })

  it('should return a blob on stop', async () => {
    const recorder = new AudioRecorder()
    await recorder.start()

    const result = await recorder.stop()

    expect(result.blob).toBeInstanceOf(Blob)
    expect(result.mimeType).toBe('audio/webm;codecs=opus')
    expect(result.durationMs).toBeGreaterThanOrEqual(0)
    expect(mockStop).toHaveBeenCalled()
  })

  it('should throw if stopped while not recording', async () => {
    const recorder = new AudioRecorder()
    await expect(recorder.stop()).rejects.toThrow('Recorder is not recording')
  })

  it('should return to idle state after stop', async () => {
    const recorder = new AudioRecorder()
    await recorder.start()
    await recorder.stop()

    expect(recorder.state).toBe('idle')
  })

  it('should return to idle state after cancel', async () => {
    const recorder = new AudioRecorder()
    await recorder.start()
    recorder.cancel()

    expect(recorder.state).toBe('idle')
  })

  it('should return an analyser node', async () => {
    const recorder = new AudioRecorder()
    await recorder.start()

    const node = recorder.getAnalyserNode()
    expect(node).toBeTruthy()

    recorder.cancel()
  })
})

describe('Constants', () => {
  it('should set max recording duration to 120 seconds', () => {
    expect(MAX_RECORDING_DURATION_MS).toBe(120_000)
  })

  it('should set max file size to 25MB', () => {
    expect(MAX_FILE_SIZE_BYTES).toBe(25 * 1024 * 1024)
  })
})
