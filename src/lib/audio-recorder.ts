/**
 * Cross-browser MediaRecorder wrapper for voice recording.
 * Handles MIME type detection (webm for Chrome, mp4 for Safari/iOS)
 * and provides start/stop lifecycle with duration tracking.
 */

export type RecorderState = 'idle' | 'recording' | 'stopping'

export interface RecordingResult {
  blob: Blob
  durationMs: number
  mimeType: string
}

export function getSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') {
    return 'audio/webm'
  }

  // Prefer webm (Chrome, Firefox, Android)
  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
    return 'audio/webm;codecs=opus'
  }
  if (MediaRecorder.isTypeSupported('audio/webm')) {
    return 'audio/webm'
  }
  // Fallback for Safari/iOS
  if (MediaRecorder.isTypeSupported('audio/mp4')) {
    return 'audio/mp4'
  }

  return 'audio/webm'
}

export function getFileExtension(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'mp4'
  return 'webm'
}

export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private stream: MediaStream | null = null
  private chunks: Blob[] = []
  private startTime = 0
  private _state: RecorderState = 'idle'
  private _mimeType: string

  constructor() {
    this._mimeType = getSupportedMimeType()
  }

  get state(): RecorderState {
    return this._state
  }

  get mimeType(): string {
    return this._mimeType
  }

  async start(): Promise<void> {
    if (this._state !== 'idle') {
      throw new Error('Recorder is already active')
    }

    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 16000,
      },
    })

    this.chunks = []
    this.mediaRecorder = new MediaRecorder(this.stream, {
      mimeType: this._mimeType,
    })

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.chunks.push(event.data)
      }
    }

    this.mediaRecorder.start(100) // Collect data every 100ms
    this.startTime = Date.now()
    this._state = 'recording'
  }

  async stop(): Promise<RecordingResult> {
    if (this._state !== 'recording' || !this.mediaRecorder) {
      throw new Error('Recorder is not recording')
    }

    this._state = 'stopping'

    return new Promise<RecordingResult>((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No media recorder'))
        return
      }

      this.mediaRecorder.onstop = () => {
        const durationMs = Date.now() - this.startTime
        const blob = new Blob(this.chunks, { type: this._mimeType })

        this.cleanup()

        resolve({
          blob,
          durationMs,
          mimeType: this._mimeType,
        })
      }

      this.mediaRecorder.onerror = () => {
        this.cleanup()
        reject(new Error('Recording failed'))
      }

      this.mediaRecorder.stop()
    })
  }

  cancel(): void {
    this.cleanup()
  }

  getAnalyserNode(): AnalyserNode | null {
    if (!this.stream) return null

    const audioContext = new AudioContext()
    const source = audioContext.createMediaStreamSource(this.stream)
    const analyser = audioContext.createAnalyser()
    analyser.fftSize = 256
    source.connect(analyser)
    return analyser
  }

  private cleanup(): void {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop())
      this.stream = null
    }
    this.mediaRecorder = null
    this.chunks = []
    this._state = 'idle'
  }
}

export const MAX_RECORDING_DURATION_MS = 120_000 // 120 seconds
export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024 // 25MB (Whisper limit)
