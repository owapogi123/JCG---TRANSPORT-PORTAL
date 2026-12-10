import { useEffect, useState } from 'react'

export type ToneKind =
  | 'tap'
  | 'select'
  | 'toggleOn'
  | 'toggleOff'
  | 'cobalt'
  | 'orange'
  | 'jade'
  | 'crimson'
  | 'keypad'

let audioCtx: AudioContext | null = null
let soundEnabled = true
const listeners = new Set<(enabled: boolean) => void>()

try {
  const saved = window.localStorage.getItem('jpg-sound')
  if (saved === 'off') soundEnabled = false
} catch {
  // Ignore storage restrictions
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
  endFreq?: number
) {
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + duration + 0.015)
}

/**
 * Plays crisp, subtle hardware-inspired tactile UI tones via Web Audio API
 * (plus gentle mobile vibration haptic when supported).
 */
export function playTone(kind: ToneKind = 'tap') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(kind === 'jade' || kind === 'crimson' ? 12 : 6)
    } catch {
      // Ignore vibration errors on unsupported browsers
    }
  }

  if (!soundEnabled) return

  const ctx = getContext()
  if (!ctx) return

  try {
    switch (kind) {
      case 'tap':
        // Soft tactile porcelain/hardware click
        playNote(ctx, 290, 0, 0.045, 0.042, 'triangle', 145)
        break
      case 'keypad':
        // Crisp light key tap
        playNote(ctx, 420, 0, 0.036, 0.034, 'sine', 260)
        break
      case 'select':
        // Warm woody pop for dropdown selection & segmented switches
        playNote(ctx, 380, 0, 0.055, 0.045, 'sine', 520)
        break
      case 'toggleOn':
        playNote(ctx, 360, 0, 0.05, 0.042, 'sine', 540)
        playNote(ctx, 540, 0.04, 0.065, 0.036, 'sine')
        break
      case 'toggleOff':
        playNote(ctx, 500, 0, 0.05, 0.042, 'sine', 330)
        break
      case 'cobalt':
        // Crisp upward two-note chime (Time-In, Departed, Confirm)
        playNote(ctx, 523.25, 0, 0.085, 0.05, 'sine')
        playNote(ctx, 659.25, 0.055, 0.13, 0.048, 'sine')
        break
      case 'orange':
        // Warm amber fifth chime (Primary CTA, Arrived, Join Trip)
        playNote(ctx, 440, 0, 0.08, 0.048, 'triangle')
        playNote(ctx, 659.25, 0.05, 0.12, 0.042, 'sine')
        break
      case 'jade':
        // Resolved major triad shimmer (Trip Completed / Success)
        playNote(ctx, 523.25, 0, 0.08, 0.046, 'sine')
        playNote(ctx, 659.25, 0.05, 0.09, 0.044, 'sine')
        playNote(ctx, 783.99, 0.1, 0.17, 0.048, 'sine')
        break
      case 'crimson':
        // Gentle downward stop cadence (Time-Out, Decline)
        playNote(ctx, 440, 0, 0.085, 0.046, 'triangle')
        playNote(ctx, 329.63, 0.06, 0.14, 0.044, 'sine')
        break
    }
  } catch {
    // Fail silently if audio playback is blocked
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled
}

export function toggleSoundEnabled(): boolean {
  soundEnabled = !soundEnabled
  try {
    window.localStorage.setItem('jpg-sound', soundEnabled ? 'on' : 'off')
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((fn) => fn(soundEnabled))
  if (soundEnabled) {
    playTone('toggleOn')
  }
  return soundEnabled
}

export function useSoundPreference() {
  const [enabled, setEnabled] = useState(soundEnabled)

  useEffect(() => {
    const listener = (next: boolean) => setEnabled(next)
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  return {
    soundEnabled: enabled,
    toggleSound: toggleSoundEnabled,
  }
}
