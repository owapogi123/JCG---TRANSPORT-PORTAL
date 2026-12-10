import { useEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  targetX: number
  targetY: number
  cloudAngle: number
  cloudRadius: number
  cloudSpeed: number
  cloudDepth: number
  stagger: number
  baseRadius: number
  twinklePhase: number
  twinkleSpeed: number
  isAmbient: boolean
}

interface ParticleLogoHeroProps {
  text?: string
  height?: number
}

/**
 * Theme-aware high-DPI dot-matrix particle hero:
 * Adapts smoothly to Light Mode (Deep Slate-Navy dots) and Dark Mode (Ice-Silver dots)
 * with a subtle Tangerine specular shimmer sweeping across the formed "JPG" wordmark.
 */
export function ParticleLogoHero({
  text = 'JCG',
  height = 176,
}: ParticleLogoHeroProps) {
  const { theme } = useTheme()
  const themeRef = useRef(theme)
  themeRef.current = theme

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId = 0
    let particles: Particle[] = []
    let width = container.clientWidth || 320
    const pointer = { x: -9999, y: -9999, active: false }

    const CYCLE_DURATION = 11.2
    const DISPERSE_END = 1.8
    const FORM_END = 3.1
    const HOLD_END = 9.3

    const startTime = performance.now()
    let manualPulseOffset = 0

    const buildParticles = (w: number, h: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const offscreen = document.createElement('canvas')
      offscreen.width = w
      offscreen.height = h
      const offCtx = offscreen.getContext('2d')
      if (!offCtx) return

      offCtx.clearRect(0, 0, w, h)
      const fontSize = Math.min(Math.max(w * 0.27, 68), 92)
      offCtx.font = `900 ${fontSize}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`
      offCtx.fillStyle = '#000000'
      offCtx.textAlign = 'center'
      offCtx.textBaseline = 'middle'

      const letters = text.split('')
      const tracking = fontSize * 0.09
      const widths = letters.map((ch) => offCtx.measureText(ch).width)
      const totalWidth =
        widths.reduce((acc, cw) => acc + cw, 0) +
        tracking * Math.max(letters.length - 1, 0)

      let cursorX = (w - totalWidth) / 2
      const centerY = h * 0.51

      letters.forEach((ch, idx) => {
        const cw = widths[idx]
        offCtx.fillText(ch, cursorX + cw / 2, centerY)
        cursorX += cw + tracking
      })

      const imgData = offCtx.getImageData(0, 0, w, h).data
      const gridStep = w < 320 ? 4.2 : 4.6
      const cx = w / 2
      const cy = h * 0.5
      const maxCloudR = Math.min(w * 0.42, h * 0.46)

      const nextParticles: Particle[] = []

      for (let py = 2; py < h - 2; py += gridStep) {
        for (let px = 2; px < w - 2; px += gridStep) {
          const ix = Math.round(px)
          const iy = Math.round(py)
          const alpha = imgData[(iy * w + ix) * 4 + 3]

          if (alpha > 135) {
            const angle = Math.random() * Math.PI * 2
            const rNorm = Math.pow(Math.random(), 0.62)
            const radius = rNorm * maxCloudR
            const startX = cx + Math.cos(angle) * radius
            const startY = cy + Math.sin(angle) * radius

            const distFromCenter = Math.hypot(px - cx, py - cy)
            const normDist = Math.min(distFromCenter / (w * 0.4), 1)

            nextParticles.push({
              x: startX,
              y: startY,
              vx: 0,
              vy: 0,
              targetX: px,
              targetY: py,
              cloudAngle: angle,
              cloudRadius: radius,
              cloudSpeed: (0.18 + Math.random() * 0.34) * (Math.random() > 0.15 ? 1 : -0.6),
              cloudDepth: 0.38 + Math.random() * 0.62,
              stagger: normDist * 0.65 + Math.random() * 0.35,
              baseRadius: gridStep * 0.31 + (Math.random() - 0.5) * 0.2,
              twinklePhase: Math.random() * Math.PI * 2,
              twinkleSpeed: 1.5 + Math.random() * 2.3,
              isAmbient: false,
            })
          }
        }
      }

      const ambientCount = 36
      for (let i = 0; i < ambientCount; i++) {
        const angle = (i / ambientCount) * Math.PI * 2 + Math.random() * 0.25
        const radius = maxCloudR * (0.65 + Math.random() * 0.4)
        const ax = cx + Math.cos(angle) * radius
        const ay = cy + Math.sin(angle) * radius

        nextParticles.push({
          x: ax,
          y: ay,
          vx: 0,
          vy: 0,
          targetX: ax,
          targetY: ay,
          cloudAngle: angle,
          cloudRadius: radius,
          cloudSpeed: 0.12 + Math.random() * 0.2,
          cloudDepth: 0.22 + Math.random() * 0.35,
          stagger: Math.random(),
          baseRadius: 0.85 + Math.random() * 0.65,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 1.2 + Math.random() * 1.8,
          isAmbient: true,
        })
      }

      particles = nextParticles
    }

    const setup = async () => {
      try {
        await document.fonts.ready
      } catch {
        // Fallback safely
      }
      width = container.clientWidth || 320
      buildParticles(width, height)
    }

    setup()

    const handleResize = () => {
      const nextWidth = container.clientWidth || 320
      if (Math.abs(nextWidth - width) > 8) {
        width = nextWidth
        buildParticles(width, height)
      }
    }

    window.addEventListener('resize', handleResize)

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }

    const onPointerLeave = () => {
      pointer.active = false
      pointer.x = -9999
      pointer.y = -9999
    }

    const onTap = () => {
      const elapsed = ((performance.now() - startTime) / 1000 + manualPulseOffset) % CYCLE_DURATION
      if (elapsed > FORM_END && elapsed < HOLD_END) {
        manualPulseOffset += HOLD_END - elapsed
      }
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointerup', onPointerLeave)
    canvas.addEventListener('click', onTap)

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

    const render = (now: number) => {
      const tSec = (now - startTime) / 1000
      const cycleT = (tSec + manualPulseOffset) % CYCLE_DURATION
      const isDark = themeRef.current === 'dark'

      // Base slate-navy (light) or crisp silver (dark), blended subtly with Tangerine shimmer
      const baseR = isDark ? 232 : 52
      const baseG = isDark ? 237 : 64
      const baseB = isDark ? 245 : 86

      const accentR = isDark ? 255 : 242
      const accentG = isDark ? 130 : 108
      const accentB = isDark ? 46 : 22

      const cx = width / 2
      const cy = height * 0.5

      ctx.clearRect(0, 0, width, height)

      let globalForm = 0
      if (cycleT < DISPERSE_END) {
        globalForm = 0
      } else if (cycleT < FORM_END) {
        globalForm = (cycleT - DISPERSE_END) / (FORM_END - DISPERSE_END)
      } else if (cycleT < HOLD_END) {
        globalForm = 1
      } else {
        globalForm = 1 - (cycleT - HOLD_END) / (CYCLE_DURATION - HOLD_END)
      }

      const wavePos = ((tSec * 0.52) % 2.4) - 0.7

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        if (p.isAmbient) {
          const angle = p.cloudAngle + tSec * p.cloudSpeed
          const wobble = Math.sin(tSec * 0.9 + p.twinklePhase) * 4.5
          const tx = cx + Math.cos(angle) * (p.cloudRadius + wobble)
          const ty = cy + Math.sin(angle) * (p.cloudRadius * 0.88 + wobble)

          p.x += (tx - p.x) * 0.06
          p.y += (ty - p.y) * 0.06

          const twinkle = 0.55 + 0.45 * Math.sin(tSec * p.twinkleSpeed + p.twinklePhase)
          const alpha = p.cloudDepth * twinkle * (0.46 - globalForm * 0.22)

          ctx.beginPath()
          ctx.arc(p.x, p.y, p.baseRadius, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${baseR}, ${baseG}, ${baseB}, ${alpha.toFixed(3)})`
          ctx.fill()
          continue
        }

        const staggerSpan = 0.34
        const localProgress = Math.max(
          0,
          Math.min(1, globalForm * (1 + staggerSpan) - p.stagger * staggerSpan)
        )
        const formFactor = easeInOutCubic(localProgress)

        const orbitAngle = p.cloudAngle + tSec * p.cloudSpeed
        const breathe = 1 + Math.sin(tSec * 1.1 + p.twinklePhase) * 0.06
        const cloudX = cx + Math.cos(orbitAngle) * p.cloudRadius * breathe
        const cloudY = cy + Math.sin(orbitAngle) * (p.cloudRadius * 0.9) * breathe

        const transitionArc = Math.sin(formFactor * Math.PI)
        const swirlOffsetAngle = orbitAngle + Math.PI * 0.45
        const swirlMag = transitionArc * 16

        const desiredX =
          cloudX * (1 - formFactor) +
          p.targetX * formFactor +
          Math.cos(swirlOffsetAngle) * swirlMag
        const desiredY =
          cloudY * (1 - formFactor) +
          p.targetY * formFactor +
          Math.sin(swirlOffsetAngle) * swirlMag

        const stiffness = 0.085 + formFactor * 0.095
        const damping = 0.76
        p.vx = (p.vx + (desiredX - p.x) * stiffness) * damping
        p.vy = (p.vy + (desiredY - p.y) * stiffness) * damping

        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const dist = Math.hypot(dx, dy)
          const repelRadius = 52
          if (dist < repelRadius && dist > 0.1) {
            const force = ((repelRadius - dist) / repelRadius) * 2.6
            p.vx += (dx / dist) * force
            p.vy += (dy / dist) * force
          }
        }

        p.x += p.vx
        p.y += p.vy

        const normX = p.targetX / width
        const normY = p.targetY / height
        const diagDist = Math.abs(normX * 0.75 + normY * 0.25 - wavePos)
        const shimmerBoost = Math.max(0, 1 - diagDist / 0.16) * formFactor

        const twinkle = 0.8 + 0.2 * Math.sin(tSec * p.twinkleSpeed + p.twinklePhase)
        const radius =
          p.baseRadius * (0.7 + 0.3 * p.cloudDepth) * (1 - formFactor) +
          p.baseRadius * (1 + shimmerBoost * 0.22) * formFactor

        const cloudAlpha = (0.2 + p.cloudDepth * 0.56) * twinkle
        const formedAlpha = Math.min(1, 0.82 + twinkle * 0.18)
        const alpha = cloudAlpha * (1 - formFactor) + formedAlpha * formFactor

        // Subtle Tangerine shimmer sweep across the dot-matrix letters
        const blend = shimmerBoost * 0.75
        const r = Math.round(baseR * (1 - blend) + accentR * blend)
        const g = Math.round(baseG * (1 - blend) + accentG * blend)
        const b = Math.round(baseB * (1 - blend) + accentB * blend)

        ctx.beginPath()
        ctx.arc(p.x, p.y, Math.max(0.65, radius), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
        ctx.fill()
      }

      animationFrameId = window.requestAnimationFrame(render)
    }

    animationFrameId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerup', onPointerLeave)
      canvas.removeEventListener('click', onTap)
    }
  }, [text, height])

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none overflow-hidden bg-transparent"
      style={{ height }}
      aria-label={`${text} animated dot-matrix emblem`}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-pointer touch-none"
      />
    </div>
  )
}
