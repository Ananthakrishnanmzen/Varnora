import React, { useEffect, useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { PookkalamMandala, KasavuCorner } from './KeralaMotifs'

const TOTAL_DURATION_MS = 8200

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3)
const easeInOutCubic = (t) => {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}
const easeInQuad = (t) => {
  const x = clamp01(t)
  return x * x
}

// Four lush festival pigment ribbons matching /logo.jpeg splashes
const RIBBONS = [
  {
    name: 'saffron',
    color: '245, 158, 11', // #f59e0b
    core: '254, 240, 138',
    startNorm: [-0.08, -0.06],
    spiralSign: 1,
    angleOffset: Math.PI * 1.18,
    phase: 0.0,
    delay: 0.0,
  },
  {
    name: 'crimson',
    color: '220, 38, 38', // #dc2626
    core: '254, 202, 202',
    startNorm: [-0.08, 1.08],
    spiralSign: -1,
    angleOffset: Math.PI * 0.78,
    phase: 1.5,
    delay: 0.14,
  },
  {
    name: 'peacock',
    color: '13, 148, 136', // #0d9488
    core: '153, 246, 228',
    startNorm: [1.08, -0.06],
    spiralSign: 1,
    angleOffset: -Math.PI * 0.22,
    phase: 3.1,
    delay: 0.08,
  },
  {
    name: 'royal',
    color: '124, 58, 237', // #7c3aed
    core: '221, 214, 254',
    startNorm: [1.08, 1.08],
    spiralSign: -1,
    angleOffset: Math.PI * 0.24,
    phase: 4.4,
    delay: 0.2,
  },
]

const PETAL_PALETTE = [
  { fill: '#f59e0b', shade: '#d97706', highlight: '#fde68a', kind: 'marigold' },
  { fill: '#f97316', shade: '#c2410c', highlight: '#fed7aa', kind: 'marigold' },
  { fill: '#fbbf24', shade: '#b45309', highlight: '#fef3c7', kind: 'marigold' },
  { fill: '#dc2626', shade: '#991b1b', highlight: '#fca5a5', kind: 'rose' },
  { fill: '#e11d48', shade: '#9f1239', highlight: '#fda4af', kind: 'rose' },
  { fill: '#be123c', shade: '#881337', highlight: '#fecdd3', kind: 'rose' },
]

function createSpark(w, h, initial = false) {
  const spreadX = Math.min(w * 0.72, 680)
  return {
    x: w * 0.5 + (Math.random() - 0.5) * spreadX,
    y: initial ? h * (0.2 + Math.random() * 0.85) : h + Math.random() * 60,
    vy: 28 + Math.random() * 58,
    vxDrift: (Math.random() - 0.5) * 18,
    wobbleAmp: 8 + Math.random() * 20,
    wobbleFreq: 1.1 + Math.random() * 1.9,
    phase: Math.random() * Math.PI * 2,
    radius: 1.1 + Math.random() * 2.5,
    alpha: 0.45 + Math.random() * 0.55,
    warmth: Math.random(),
  }
}

function createPetal(w, h, preSeeded = false) {
  const palette = PETAL_PALETTE[Math.floor(Math.random() * PETAL_PALETTE.length)]
  // Slightly prefer outer/top bands so petals frame the central logo gracefully
  const lane = Math.random()
  let x
  if (lane < 0.36) {
    x = Math.random() * w * 0.34
  } else if (lane < 0.72) {
    x = w * 0.66 + Math.random() * w * 0.34
  } else {
    x = Math.random() * w
  }

  return {
    x,
    y: preSeeded ? -20 - Math.random() * h * 0.55 : -24 - Math.random() * 110,
    vy: 42 + Math.random() * 54,
    vx: (Math.random() - 0.45) * 28,
    swayAmp: 16 + Math.random() * 34,
    swayFreq: 0.9 + Math.random() * 1.4,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 2.2,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 1.6 + Math.random() * 2.2,
    size: (palette.kind === 'rose' ? 9 : 7.5) + Math.random() * 7.5,
    opacity: 0.68 + Math.random() * 0.28,
    palette,
  }
}

function getRibbonPoint(ribbon, u, w, h, cx, cy, timeSec) {
  const startX = ribbon.startNorm[0] * w
  const startY = ribbon.startNorm[1] * h
  const dx = startX - cx
  const dy = startY - cy
  const maxR = Math.hypot(dx, dy)
  const baseAngle = Math.atan2(dy, dx)

  // Spiral gracefully inward as u goes 0 -> 1
  const r = maxR * Math.pow(1 - u, 1.18)
  const swirlTurns = 1.65 * Math.PI * ribbon.spiralSign
  const theta =
    baseAngle +
    swirlTurns * Math.pow(u, 1.35) +
    Math.sin(u * 6.5 - timeSec * 2.2 + ribbon.phase) * 0.12 * (1 - u * 0.4)

  const organicLift = Math.sin(u * Math.PI * 3 + ribbon.phase) * Math.min(w, h) * 0.028 * (1 - u)
  const x = cx + Math.cos(theta) * r + Math.cos(theta + Math.PI / 2) * organicLift
  const y = cy + Math.sin(theta) * r + Math.sin(theta + Math.PI / 2) * organicLift

  return { x, y }
}

function drawFloralPetal(ctx, petal) {
  const { size, palette, rot, flipPhase } = petal
  const flipScale = 0.35 + 0.65 * Math.abs(Math.cos(flipPhase))

  ctx.save()
  ctx.translate(petal.x, petal.y)
  ctx.rotate(rot)
  ctx.scale(1, flipScale)

  const grad = ctx.createLinearGradient(0, -size, 0, size)
  grad.addColorStop(0, palette.highlight)
  grad.addColorStop(0.45, palette.fill)
  grad.addColorStop(1, palette.shade)

  ctx.fillStyle = grad
  ctx.beginPath()
  if (palette.kind === 'rose') {
    // Organic cupped rose petal silhouette
    ctx.moveTo(0, size * 0.85)
    ctx.bezierCurveTo(-size * 0.95, size * 0.3, -size * 0.85, -size * 0.78, 0, -size * 0.92)
    ctx.bezierCurveTo(size * 0.85, -size * 0.78, size * 0.95, size * 0.3, 0, size * 0.85)
  } else {
    // Slender fluted marigold petal silhouette
    ctx.moveTo(0, size * 0.9)
    ctx.bezierCurveTo(-size * 0.58, size * 0.35, -size * 0.55, -size * 0.65, 0, -size)
    ctx.bezierCurveTo(size * 0.55, -size * 0.65, size * 0.58, size * 0.35, 0, size * 0.9)
  }
  ctx.closePath()
  ctx.fill()

  // Delicate translucent central highlight vein
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.32)'
  ctx.lineWidth = 0.7
  ctx.beginPath()
  ctx.moveTo(0, size * 0.55)
  ctx.quadraticCurveTo(size * 0.08, 0, 0, -size * 0.6)
  ctx.stroke()

  ctx.restore()
}

export default function IntroSplash({ onComplete }) {
  const mainCanvasRef = useRef(null)
  const ribbonCanvasRef = useRef(null)
  const completedRef = useRef(false)
  const [phase, setPhase] = useState('brass') // 'brass' | 'ribbons' | 'burst' | 'reveal'
  const [isParchment, setIsParchment] = useState(false)
  const [logoVisible, setLogoVisible] = useState(false)

  const finishIntro = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete?.()
  }, [onComplete])

  // Lock page scrolling while splash overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  // Master 60fps HTML5 Canvas + timeline orchestrator
  useEffect(() => {
    const canvas = mainCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    // Low-res offscreen canvas for soft blurred watercolor ribbon bloom (ultra-fast 60fps on mobile!)
    const ribbonCanvas = document.createElement('canvas')
    ribbonCanvasRef.current = ribbonCanvas
    const rCtx = ribbonCanvas.getContext('2d', { alpha: true })

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    const RIBBON_SCALE = 0.32

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      ribbonCanvas.width = Math.max(1, Math.floor(width * RIBBON_SCALE))
      ribbonCanvas.height = Math.max(1, Math.floor(height * RIBBON_SCALE))
    }

    resize()
    window.addEventListener('resize', resize)

    const isCompact = width < 640
    const sparkCount = isCompact ? 46 : 74
    const petalCount = isCompact ? 30 : 48

    const sparks = Array.from({ length: sparkCount }, () => createSpark(width, height, true))
    const petals = Array.from({ length: petalCount }, () => createPetal(width, height, true))
    const ribbonDust = []

    const startTime = performance.now()
    let lastTime = startTime
    let rafId = 0

    let currentPhase = 'brass'
    let parchmentSet = false
    let logoSet = false

    const renderFrame = (now) => {
      const elapsedMs = now - startTime
      const t = elapsedMs / 1000
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // Stage transitions synced accurately to specification
      if (t >= 2.0 && t < 4.2 && currentPhase !== 'ribbons') {
        currentPhase = 'ribbons'
        setPhase('ribbons')
      } else if (t >= 4.2 && t < 5.0 && currentPhase !== 'burst') {
        currentPhase = 'burst'
        setPhase('burst')
      } else if (t >= 5.0 && currentPhase !== 'reveal') {
        currentPhase = 'reveal'
        setPhase('reveal')
      }

      if (t >= 4.58 && !parchmentSet) {
        parchmentSet = true
        setIsParchment(true)
      }
      if (t >= 5.0 && !logoSet) {
        logoSet = true
        setLogoVisible(true)
      }

      if (elapsedMs >= TOTAL_DURATION_MS) {
        finishIntro()
        return
      }

      const cx = width * 0.5
      const cy = height * 0.5
      const minDim = Math.min(width, height)
      const maxDim = Math.max(width, height)

      ctx.clearRect(0, 0, width, height)

      // ================================================================
      // STAGE 1 & 2: Warm Flickering Nilavilakku Brass Aura + Rising Sparks
      // ================================================================
      const darkPresence = 1 - easeInOutCubic((t - 4.45) / 0.55)

      if (darkPresence > 0.005) {
        // Multi-frequency organic lamp flicker
        const flicker =
          1 +
          Math.sin(t * 7.2) * 0.045 +
          Math.sin(t * 13.7 + 1.1) * 0.025 +
          Math.cos(t * 3.1) * 0.035

        const rampIn = easeOutCubic(t / 1.1)
        const chargeBoost = t > 3.2 ? easeInQuad((t - 3.2) / 1.1) * 0.55 : 0
        const auraRadius = minDim * (0.38 + chargeBoost * 0.25) * flicker

        ctx.save()
        ctx.globalCompositeOperation = 'lighter'

        // Wide warm brass glow
        const outerAura = ctx.createRadialGradient(cx, cy, 0, cx, cy, auraRadius * 1.45)
        outerAura.addColorStop(0, `rgba(255, 214, 102, ${(0.34 + chargeBoost * 0.25) * rampIn * darkPresence})`)
        outerAura.addColorStop(0.28, `rgba(245, 158, 11, ${(0.22 + chargeBoost * 0.16) * rampIn * darkPresence})`)
        outerAura.addColorStop(0.62, `rgba(180, 83, 9, ${0.09 * rampIn * darkPresence})`)
        outerAura.addColorStop(1, 'rgba(26, 15, 10, 0)')

        ctx.fillStyle = outerAura
        ctx.fillRect(0, 0, width, height)

        // Bright Nilavilakku inner flame core
        const innerCoreRadius = minDim * (0.1 + chargeBoost * 0.08) * flicker
        const innerCore = ctx.createRadialGradient(cx, cy, 0, cx, cy, innerCoreRadius)
        innerCore.addColorStop(0, `rgba(255, 250, 224, ${(0.72 + chargeBoost * 0.28) * rampIn * darkPresence})`)
        innerCore.addColorStop(0.45, `rgba(251, 191, 36, ${0.32 * rampIn * darkPresence})`)
        innerCore.addColorStop(1, 'rgba(245, 158, 11, 0)')

        ctx.fillStyle = innerCore
        ctx.beginPath()
        ctx.arc(cx, cy, innerCoreRadius, 0, Math.PI * 2)
        ctx.fill()

        // Rising golden spark / ember particles
        for (let i = 0; i < sparks.length; i++) {
          const s = sparks[i]
          s.y -= s.vy * dt * (1 + chargeBoost * 0.7)
          s.x += (s.vxDrift + Math.sin(t * s.wobbleFreq + s.phase) * s.wobbleAmp) * dt

          // Gentle inward swirl pull during Stage 2
          if (t > 2.2) {
            const pull = clamp01((t - 2.2) / 2.0) * 0.45 * dt
            s.x += (cx - s.x) * pull
            s.y += (cy - s.y) * pull * 0.5
          }

          if (s.y < -30) {
            sparks[i] = createSpark(width, height, false)
            continue
          }

          const heightFade = clamp01((s.y + 20) / (height * 0.35)) * clamp01((height - s.y + 40) / 110)
          const twinkle = 0.62 + 0.38 * Math.sin(t * 5.2 + s.phase)
          const alpha = s.alpha * heightFade * twinkle * rampIn * darkPresence

          if (alpha > 0.01) {
            const glowR = s.radius * 3.4
            const sg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR)
            if (s.warmth > 0.35) {
              sg.addColorStop(0, `rgba(255, 248, 214, ${alpha})`)
              sg.addColorStop(0.42, `rgba(251, 191, 36, ${alpha * 0.65})`)
            } else {
              sg.addColorStop(0, `rgba(255, 232, 179, ${alpha})`)
              sg.addColorStop(0.42, `rgba(245, 158, 11, ${alpha * 0.6})`)
            }
            sg.addColorStop(1, 'rgba(245, 158, 11, 0)')

            ctx.fillStyle = sg
            ctx.beginPath()
            ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        ctx.restore()
      }

      // ================================================================
      // STAGE 2 (2.0s - 4.2s): Four Lush Blurred Swirling Watercolor Ribbons
      // ================================================================
      if (t >= 1.95 && t <= 4.9 && rCtx) {
        const ribbonFadeOut = t > 4.25 ? 1 - easeOutCubic((t - 4.25) / 0.6) : 1
        const rw = ribbonCanvas.width
        const rh = ribbonCanvas.height

        rCtx.clearRect(0, 0, rw, rh)
        rCtx.save()
        rCtx.scale(RIBBON_SCALE, RIBBON_SCALE)
        rCtx.globalCompositeOperation = 'lighter'
        rCtx.lineCap = 'round'
        rCtx.lineJoin = 'round'

        const baseStroke = Math.max(14, minDim * 0.036)

        for (let rIdx = 0; rIdx < RIBBONS.length; rIdx++) {
          const ribbon = RIBBONS[rIdx]
          const localP = clamp01((t - 2.0 - ribbon.delay) / (2.2 - ribbon.delay))
          if (localP <= 0) continue

          const headU = easeInOutCubic(localP)
          const tailU = Math.max(0, headU - 0.56)
          const segments = 34

          // Draw multi-layered organic blurred watercolor ribbon in tapered steps
          for (let seg = 0; seg < segments; seg++) {
            const f0 = seg / segments
            const f1 = (seg + 1) / segments
            const u0 = tailU + (headU - tailU) * f0
            const u1 = tailU + (headU - tailU) * f1

            const p0 = getRibbonPoint(ribbon, u0, width, height, cx, cy, t)
            const p1 = getRibbonPoint(ribbon, u1, width, height, cx, cy, t)

            // Tapered brush profile: thin tail -> plush belly -> luminous tapered tip
            const taper = Math.sin(f1 * Math.PI * 0.88) * (0.35 + 0.65 * f1)
            const segAlpha = taper * ribbonFadeOut

            // Pass 1: Wide lush watercolor outer halo
            rCtx.strokeStyle = `rgba(${ribbon.color}, ${segAlpha * 0.24})`
            rCtx.lineWidth = baseStroke * (2.6 + taper * 1.4)
            rCtx.beginPath()
            rCtx.moveTo(p0.x, p0.y)
            rCtx.lineTo(p1.x, p1.y)
            rCtx.stroke()

            // Pass 2: Rich saturated watercolor body
            rCtx.strokeStyle = `rgba(${ribbon.color}, ${segAlpha * 0.42})`
            rCtx.lineWidth = baseStroke * (1.1 + taper * 0.55)
            rCtx.beginPath()
            rCtx.moveTo(p0.x, p0.y)
            rCtx.lineTo(p1.x, p1.y)
            rCtx.stroke()

            // Pass 3: Luminous liquid highlight core
            rCtx.strokeStyle = `rgba(${ribbon.core}, ${segAlpha * 0.48})`
            rCtx.lineWidth = baseStroke * (0.28 + taper * 0.22)
            rCtx.beginPath()
            rCtx.moveTo(p0.x, p0.y)
            rCtx.lineTo(p1.x, p1.y)
            rCtx.stroke()
          }

          // Luminous leading brush tip bloom + shed pigment sparkles
          const tip = getRibbonPoint(ribbon, headU, width, height, cx, cy, t)
          const tipR = baseStroke * 2.4
          const tipGrad = rCtx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, tipR)
          tipGrad.addColorStop(0, `rgba(${ribbon.core}, ${0.85 * ribbonFadeOut})`)
          tipGrad.addColorStop(0.42, `rgba(${ribbon.color}, ${0.52 * ribbonFadeOut})`)
          tipGrad.addColorStop(1, `rgba(${ribbon.color}, 0)`)
          rCtx.fillStyle = tipGrad
          rCtx.beginPath()
          rCtx.arc(tip.x, tip.y, tipR, 0, Math.PI * 2)
          rCtx.fill()

          if (localP > 0.05 && localP < 0.98 && Math.random() < 0.55) {
            ribbonDust.push({
              x: tip.x + (Math.random() - 0.5) * 18,
              y: tip.y + (Math.random() - 0.5) * 18,
              vx: (Math.random() - 0.5) * 34,
              vy: (Math.random() - 0.5) * 34,
              life: 0,
              maxLife: 0.55 + Math.random() * 0.45,
              r: 1.8 + Math.random() * 2.8,
              color: ribbon.core,
            })
          }
        }

        rCtx.restore()

        // Composite upscaled offscreen ribbon canvas with silky bilinear watercolor blur
        ctx.save()
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.globalCompositeOperation = 'lighter'
        ctx.drawImage(ribbonCanvas, 0, 0, width, height)
        // Second slightly boosted soft bloom pass
        ctx.globalAlpha = 0.52
        ctx.drawImage(ribbonCanvas, 0, 0, width, height)

        // Render shimmering pigment dust trails on sharp main canvas
        ctx.globalAlpha = 1
        for (let i = ribbonDust.length - 1; i >= 0; i--) {
          const d = ribbonDust[i]
          d.life += dt
          if (d.life >= d.maxLife) {
            ribbonDust.splice(i, 1)
            continue
          }
          d.x += d.vx * dt
          d.y += d.vy * dt
          const pAlpha = (1 - d.life / d.maxLife) * 0.72 * ribbonFadeOut
          ctx.fillStyle = `rgba(${d.color}, ${pAlpha})`
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.r * (1 - d.life / d.maxLife * 0.4), 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.restore()
      }

      // ================================================================
      // STAGE 3 (4.2s - 5.0s+): Luminous Golden-White Radial Light Burst
      // ================================================================
      if (t >= 4.18 && t <= 5.55) {
        const riseP = easeInOutCubic((t - 4.18) / 0.62) // 4.18 -> 4.80
        const settleP = t > 4.78 ? easeOutCubic((t - 4.78) / 0.75) : 0 // 4.78 -> 5.53
        const intensity = clamp01(riseP * (1 - settleP))
        const burstRadius = Math.max(40, maxDim * (0.14 + riseP * 1.15))

        ctx.save()
        const burstGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, burstRadius)
        burstGrad.addColorStop(0, `rgba(255, 253, 245, ${Math.min(1, intensity * 1.12)})`)
        burstGrad.addColorStop(0.32, `rgba(254, 240, 199, ${intensity * 0.94})`)
        burstGrad.addColorStop(0.62, `rgba(245, 190, 74, ${intensity * 0.56})`)
        burstGrad.addColorStop(0.86, `rgba(246, 239, 226, ${intensity * 0.24})`)
        burstGrad.addColorStop(1, 'rgba(246, 239, 226, 0)')

        ctx.fillStyle = burstGrad
        ctx.fillRect(0, 0, width, height)
        ctx.restore()
      }

      // ================================================================
      // STAGE 4 (5.0s - 8.2s): Gently Drifting Marigold & Rose Petals
      // ================================================================
      if (t >= 4.92) {
        const petalFadeIn = easeOutCubic((t - 4.92) / 0.9)

        // Subtle warm golden sunlit halo behind the logo on cream parchment
        const haloPulse = 1 + Math.sin(t * 2.1) * 0.035
        const haloR = minDim * 0.44 * haloPulse
        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR)
        halo.addColorStop(0, `rgba(255, 244, 210, ${0.58 * petalFadeIn})`)
        halo.addColorStop(0.48, `rgba(245, 198, 92, ${0.14 * petalFadeIn})`)
        halo.addColorStop(1, 'rgba(246, 239, 226, 0)')
        ctx.fillStyle = halo
        ctx.fillRect(0, 0, width, height)

        // Animate drifting marigold and rose flower petals
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i]
          p.y += p.vy * dt
          p.x += (p.vx + Math.sin(t * p.swayFreq + p.flipPhase) * p.swayAmp) * dt
          p.rot += p.vRot * dt
          p.flipPhase += p.flipSpeed * dt

          if (p.y > height + 36) {
            petals[i] = createPetal(width, height, false)
            continue
          }
          if (p.x < -40) p.x = width + 30
          if (p.x > width + 40) p.x = -30

          // Keep central logo zone softly respected so petals never obscure text
          const normDx = (p.x - cx) / (Math.min(width * 0.36, 310))
          const normDy = (p.y - cy) / (Math.min(height * 0.16, 110))
          const centerDist = Math.hypot(normDx, normDy)
          const centerClearance = centerDist < 1 ? 0.25 + 0.75 * centerDist : 1

          ctx.save()
          ctx.globalAlpha = p.opacity * petalFadeIn * centerClearance
          drawFloralPetal(ctx, p)
          ctx.restore()
        }
      }

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [finishIntro])

  return (
    <motion.div
      role="dialog"
      aria-label="VARNORA Arts Day 2026 Intro Animation"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: -28,
        scale: 1.015,
        transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden select-none"
      style={{
        backgroundColor: isParchment ? '#f6efe2' : '#1a0f0a',
        transition: 'background-color 620ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Subtle temple-wood dark vignette in Stages 1-2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isParchment ? 0 : 1,
          background:
            'radial-gradient(circle at 50% 50%, rgba(56, 26, 11, 0.28) 0%, rgba(26, 15, 10, 0.86) 68%, rgba(12, 6, 4, 0.98) 100%)',
        }}
      />

      {/* Subtle parchment watercolor corner echoes in Stage 4 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: isParchment ? 1 : 0,
          background:
            'radial-gradient(circle at 12% 18%, rgba(245, 158, 11, 0.11) 0%, transparent 42%), radial-gradient(circle at 14% 85%, rgba(220, 38, 38, 0.08) 0%, transparent 38%), radial-gradient(circle at 88% 18%, rgba(13, 148, 136, 0.09) 0%, transparent 40%), radial-gradient(circle at 86% 86%, rgba(124, 58, 237, 0.09) 0%, transparent 42%)',
        }}
      />

      {/* Counter-rotating fine-line golden Pookkalam Mandala Geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{
            opacity: isParchment ? 0.16 : phase === 'ribbons' ? 0.34 : 0.26,
            scale: isParchment ? 1.06 : 1,
          }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-[min(86vw,560px)] h-[min(86vw,560px)] flex items-center justify-center"
        >
          <PookkalamMandala
            className="w-full h-full animate-spin-slow"
            strokeColor={isParchment ? '#b78628' : '#e8c468'}
            opacity={1}
            rings={3}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{
            opacity: isParchment ? 0.11 : 0.22,
            scale: isParchment ? 1.02 : 0.98,
          }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute w-[min(60vw,375px)] h-[min(60vw,375px)] flex items-center justify-center"
        >
          <PookkalamMandala
            className="w-full h-full animate-spin-slow-reverse"
            strokeColor={isParchment ? '#c89b3c' : '#f5d278'}
            opacity={1}
            rings={2}
          />
        </motion.div>
      </div>

      {/* High-DPR HTML5 Canvas: Brass Glow, Sparks, Watercolor Ribbons, Light Burst, Petals */}
      <canvas
        ref={mainCanvasRef}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Refined Kasavu architectural corner frames emerging on Cream Parchment */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-7 z-10 transition-opacity duration-1000"
        style={{ opacity: isParchment ? 0.78 : 0.18 }}
      >
        <KasavuCorner
          className="absolute top-0 left-0"
          color={isParchment ? '#b78628' : '#e5c368'}
        />
        <KasavuCorner
          className="absolute top-0 right-0"
          flipX
          color={isParchment ? '#b78628' : '#e5c368'}
        />
        <KasavuCorner
          className="absolute bottom-0 left-0"
          flipY
          color={isParchment ? '#b78628' : '#e5c368'}
        />
        <KasavuCorner
          className="absolute bottom-0 right-0"
          flipX
          flipY
          color={isParchment ? '#b78628' : '#e5c368'}
        />
      </div>

      {/* STAGE 4 (5.0s - 8.2s): Exact /logo.png Reveal with multiply blend + radial feathering.
          Note: Avoid intermediate z-index / transform wrappers around the blended <img> so
          mix-blend-mode: multiply blends directly onto the #f6efe2 cream parchment backdrop. */}
      {logoVisible && (
        <div className="relative flex flex-col items-center justify-center px-5 sm:px-8 w-full max-w-3xl">
          {/* Warm sunlit cream-gold radial aura behind the blended logo */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.92, scale: 1 }}
            transition={{ duration: 1.3, ease: 'easeOut' }}
            className="pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255, 248, 224, 0.9) 0%, rgba(245, 198, 92, 0.22) 48%, transparent 74%)',
            }}
          />

          {/* Exact user logo asset (/logo.png with /logo.jpeg fallback) — blends directly via mix-blend-mode: multiply */}
          <motion.img
            src="/logo.png"
            onError={(e) => {
              if (!e.currentTarget.dataset.fallback) {
                e.currentTarget.dataset.fallback = '1'
                e.currentTarget.src = '/logo.jpeg'
              }
            }}
            alt="VARNORA — where colours meet culture — ARTS DAY 2026"
            width={1226}
            height={451}
            initial={{ opacity: 0, scale: 0.88, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 1.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-20 w-full max-w-[335px] sm:max-w-[540px] md:max-w-[650px] h-auto varnora-logo-blend"
          />

          {/* Refined Kasavu hairline shimmer below logo */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.95, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 mt-5 sm:mt-6 flex items-center gap-3"
          >
            <span className="h-px w-10 sm:w-20 bg-gradient-to-r from-transparent to-[#c89b3c]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#8f2618]" />
            <span className="font-display text-[10px] sm:text-xs tracking-[0.24em] sm:tracking-[0.32em] uppercase text-[#6e3b1d]">
              Festival Welcomes You
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#8f2618]" />
            <span className="h-px w-10 sm:w-20 bg-gradient-to-l from-transparent to-[#c89b3c]" />
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
