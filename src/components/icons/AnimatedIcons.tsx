import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'

export interface AnimatedIconProps {
  className?: string
  size?: number
  /** Plays animation continuously / periodically so icon feels alive on mobile */
  ambient?: boolean
  /** Trigger key or active flag that replays the animation when changed */
  active?: boolean
}

/**
 * Shared wrapper that gives every icon instant hover/tap replay + optional
 * subtle ambient re-trigger so icons stay gracefully alive on touchscreens too.
 */
function useIconTrigger(ambient = false, active?: boolean, intervalMs = 4200) {
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (active) {
      setCycle((c) => c + 1)
    }
  }, [active])

  useEffect(() => {
    if (!ambient) return
    // Stagger initial ambient trigger slightly so sibling icons don't move in lockstep
    const jitter = Math.floor(Math.random() * 1400)
    const startTimer = window.setTimeout(() => {
      setCycle((c) => c + 1)
    }, 600 + jitter)

    const id = window.setInterval(() => {
      setCycle((c) => c + 1)
    }, intervalMs + jitter)

    return () => {
      window.clearTimeout(startTimer)
      window.clearInterval(id)
    }
  }, [ambient, intervalMs])

  const trigger = () => setCycle((c) => c + 1)
  return { cycle, trigger }
}

function IconSvg({
  className = 'h-4 w-4',
  size,
  onTrigger,
  children,
}: {
  className?: string
  size?: number
  onTrigger: () => void
  children: ReactNode
}) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      onMouseEnter={onTrigger}
      onPointerDown={onTrigger}
      style={{ overflow: 'visible' }}
    >
      {children}
    </motion.svg>
  )
}

/* 1. Sun — rays stagger-pulse & gently rotate */
export function AnimatedSunIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5200)
  const rays = [
    'M12 2v2',
    'M12 20v2',
    'm4.93 4.93 1.41 1.41',
    'm17.66 17.66 1.41 1.41',
    'M2 12h2',
    'M20 12h2',
    'm6.34 17.66-1.41 1.41',
    'm19.07 4.93-1.41 1.41',
  ]
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.g
        key={`sun-${cycle}`}
        initial={{ rotate: -25 }}
        animate={{ rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      >
        <motion.circle
          cx="12"
          cy="12"
          r="4"
          initial={{ scale: 0.85 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
        />
        {rays.map((d, idx) => (
          <motion.path
            key={d}
            d={d}
            initial={{ opacity: 0.25, pathLength: 0.3 }}
            animate={{ opacity: 1, pathLength: 1 }}
            transition={{ duration: 0.32, delay: idx * 0.03 }}
          />
        ))}
      </motion.g>
    </IconSvg>
  )
}

/* 2. Moon — gentle crescent pendulum rock */
export function AnimatedMoonIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5200)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.path
        key={`moon-${cycle}`}
        d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"
        initial={{ rotate: 0 }}
        animate={{ rotate: [0, -18, 12, -5, 0] }}
        transition={{ duration: 0.72, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
    </IconSvg>
  )
}

/* 3. Volume On — concentric acoustic waves ripple sequentially */
export function AnimatedVolumeIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4600)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <motion.path
        key={`vol1-${cycle}`}
        d="M16 9a5 5 0 0 1 0 6"
        initial={{ opacity: 0.2, pathLength: 0 }}
        animate={{ opacity: 1, pathLength: 1 }}
        transition={{ duration: 0.34, ease: 'easeOut' }}
      />
      <motion.path
        key={`vol2-${cycle}`}
        d="M19.364 18.364a9 9 0 0 0 0-12.728"
        initial={{ opacity: 0.2, pathLength: 0 }}
        animate={{ opacity: 1, pathLength: 1 }}
        transition={{ duration: 0.42, delay: 0.1, ease: 'easeOut' }}
      />
    </IconSvg>
  )
}

/* 4. Volume Off — diagonal X draws cleanly */
export function AnimatedVolumeOffIcon({
  className,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(false, active)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <motion.line
        key={`vx1-${cycle}`}
        x1="22"
        x2="16"
        y1="9"
        y2="15"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.25 }}
      />
      <motion.line
        key={`vx2-${cycle}`}
        x1="16"
        x2="22"
        y1="9"
        y2="15"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.25, delay: 0.08 }}
      />
    </IconSvg>
  )
}

/* 5. Car — suspension bounce + forward nudge */
export function AnimatedCarIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4400)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.g
        key={`car-${cycle}`}
        animate={{ y: [0, -1.6, 0.4, -0.8, 0], x: [0, 1.2, 0] }}
        transition={{ duration: 0.62, ease: 'easeInOut' }}
      >
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
        <path d="M9 17h6" />
      </motion.g>
      <motion.circle
        key={`cw1-${cycle}`}
        cx="7"
        cy="17"
        r="2"
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 0.45 }}
      />
      <motion.circle
        key={`cw2-${cycle}`}
        cx="17"
        cy="17"
        r="2"
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 0.45, delay: 0.08 }}
      />
    </IconSvg>
  )
}

/* 6. UserRound — friendly head bob + shoulder stroke draw */
export function AnimatedUserIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4800)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.circle
        key={`uh-${cycle}`}
        cx="12"
        cy="8"
        r="4"
        animate={{ y: [0, -1.6, 0], scale: [1, 1.07, 1] }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      />
      <motion.path
        key={`ub-${cycle}`}
        d="M20 21a8 8 0 0 0-16 0"
        initial={{ pathLength: 0.4, opacity: 0.6 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      />
    </IconSvg>
  )
}

/* 7. ShieldCheck — shield pulse + checkmark draws itself */
export function AnimatedShieldCheckIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5000)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.path
        key={`sh-${cycle}`}
        d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 0.48 }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
      <motion.path
        key={`shc-${cycle}`}
        d="m9 12 2 2 4-4"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.42, delay: 0.08, ease: 'easeOut' }}
      />
    </IconSvg>
  )
}

/* 8. KeyRound — mechanical turn twist */
export function AnimatedKeyIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5400)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.g
        key={`key-${cycle}`}
        animate={{ rotate: [0, -24, 12, -4, 0] }}
        transition={{ duration: 0.65, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '8px', originY: '16px' }}
      >
        <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
        <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
      </motion.g>
    </IconSvg>
  )
}

/* 9. Home — doorway strokes smoothly */
export function AnimatedHomeIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4600)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.path
        key={`hm-roof-${cycle}`}
        d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
        animate={{ y: [0, -1, 0] }}
        transition={{ duration: 0.42 }}
      />
      <motion.path
        key={`hm-door-${cycle}`}
        d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"
        initial={{ pathLength: 0, opacity: 0.35 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.48, ease: 'easeOut' }}
      />
    </IconSvg>
  )
}

/* 10. Navigation — dart glides forward diagonally */
export function AnimatedNavigationIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 3800)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.polygon
        key={`nav-${cycle}`}
        points="3 11 22 2 13 21 11 13 3 11"
        animate={{ x: [0, 2.2, -0.5, 0], y: [0, -2.2, 0.5, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 0.58, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
    </IconSvg>
  )
}

/* 11. ClipboardList — checklist rows draw sequentially */
export function AnimatedClipboardIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4600)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <motion.path
        key={`cl1-${cycle}`}
        d="M12 11h4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.04 }}
      />
      <motion.path
        key={`cl2-${cycle}`}
        d="M12 16h4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.16 }}
      />
      <motion.path
        key={`cd1-${cycle}`}
        d="M8 11h.01"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.2 }}
      />
      <motion.path
        key={`cd2-${cycle}`}
        d="M8 16h.01"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.2, delay: 0.12 }}
      />
    </IconSvg>
  )
}

/* 12. Radar — sweeping radar needle + pulsing concentric waves */
export function AnimatedRadarIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 3200)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.path
        key={`r1-${cycle}`}
        d="M19.07 4.93A10 10 0 0 0 6.99 3.34"
        initial={{ opacity: 0.35 }}
        animate={{ opacity: [0.35, 1, 0.85] }}
        transition={{ duration: 0.6, delay: 0.15 }}
      />
      <motion.path
        key={`r2-${cycle}`}
        d="M4 6h.01"
        animate={{ scale: [1, 1.4, 1] }}
        transition={{ duration: 0.45 }}
      />
      <motion.path
        key={`r3-${cycle}`}
        d="M2.29 9.62A10 10 0 1 0 21.31 8.35"
        initial={{ opacity: 0.4 }}
        animate={{ opacity: [0.4, 1, 0.9] }}
        transition={{ duration: 0.65 }}
      />
      <motion.path
        key={`r4-${cycle}`}
        d="M16.24 7.76A6 6 0 1 0 8.23 16.67"
        initial={{ opacity: 0.4 }}
        animate={{ opacity: [0.4, 1, 0.9] }}
        transition={{ duration: 0.5, delay: 0.08 }}
      />
      <circle cx="12" cy="12" r="2" />
      <motion.path
        key={`r-sweep-${cycle}`}
        d="m13.41 10.59 5.66-5.66"
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
    </IconSvg>
  )
}

/* 13. MapPin — elastic pin drop bounce */
export function AnimatedMapPinIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4400)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.g
        key={`pin-${cycle}`}
        animate={{ y: [0, -3.2, 0.5, -1.2, 0] }}
        transition={{ duration: 0.62, ease: 'easeOut' }}
      >
        <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
        <motion.circle
          cx="12"
          cy="10"
          r="3"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.45, delay: 0.1 }}
        />
      </motion.g>
    </IconSvg>
  )
}

/* 14. Lock — shackle clicks up & snaps securely shut */
export function AnimatedLockIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5000)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.path
        key={`lk-shackle-${cycle}`}
        d="M7 11V7a5 5 0 0 1 10 0v4"
        animate={{ y: [0, -2.4, 0] }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.rect
        key={`lk-body-${cycle}`}
        width="18"
        height="11"
        x="3"
        y="11"
        rx="2"
        ry="2"
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 0.35, delay: 0.16 }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '16px' }}
      />
    </IconSvg>
  )
}

/* 15. LogIn — arrow glides smoothly inward */
export function AnimatedLogInIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4000)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <motion.g
        key={`lin-${cycle}`}
        animate={{ x: [0, 2.6, 0] }}
        transition={{ duration: 0.55, ease: 'easeInOut' }}
      >
        <polyline points="10 17 15 12 10 7" />
        <line x1="15" x2="3" y1="12" y2="12" />
      </motion.g>
    </IconSvg>
  )
}

/* 16. LogOut — arrow glides smoothly outward */
export function AnimatedLogOutIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4200)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <motion.g
        key={`lout-${cycle}`}
        animate={{ x: [0, 2.8, 0] }}
        transition={{ duration: 0.55, ease: 'easeInOut' }}
      >
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" x2="9" y1="12" y2="12" />
      </motion.g>
    </IconSvg>
  )
}

/* 17. Clock — minute hand sweeps cleanly around the dial */
export function AnimatedClockIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5600)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <circle cx="12" cy="12" r="10" />
      <motion.line
        key={`clk-m-${cycle}`}
        x1="12"
        y1="12"
        x2="12"
        y2="6"
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
      <motion.line
        key={`clk-h-${cycle}`}
        x1="12"
        y1="12"
        x2="16"
        y2="14"
        initial={{ rotate: 0 }}
        animate={{ rotate: 30 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
    </IconSvg>
  )
}

/* 18. Compass — magnetic needle oscillates & settles */
export function AnimatedCompassIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4200)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <circle cx="12" cy="12" r="10" />
      <motion.polygon
        key={`cmp-${cycle}`}
        points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
        animate={{ rotate: [0, 38, -22, 10, -4, 0] }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
    </IconSvg>
  )
}

/* 19. GitBranch — detour curve draws smoothly to node */
export function AnimatedGitBranchIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4600)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <line x1="6" x2="6" y1="3" y2="15" />
      <circle cx="6" cy="18" r="3" />
      <motion.path
        key={`gb-p-${cycle}`}
        d="M18 9a9 9 0 0 1-9 9"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.48, ease: 'easeOut' }}
      />
      <motion.circle
        key={`gb-c-${cycle}`}
        cx="18"
        cy="6"
        r="3"
        animate={{ scale: [0.7, 1.18, 1] }}
        transition={{ duration: 0.42, delay: 0.12 }}
        style={{ transformBox: 'view-box', originX: '18px', originY: '6px' }}
      />
    </IconSvg>
  )
}

/* 20. AlertTriangle — attentive shake + pulsing exclamation */
export function AnimatedAlertIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 3600)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.g
        key={`al-${cycle}`}
        animate={{ rotate: [0, -8, 8, -5, 4, 0] }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '14px' }}
      >
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </motion.g>
    </IconSvg>
  )
}

/* 21. QrCode — corner finder blocks pop sequentially */
export function AnimatedQrCodeIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4800)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.rect
        key={`qr1-${cycle}`}
        width="5"
        height="5"
        x="3"
        y="3"
        rx="1"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 0.35 }}
      />
      <motion.rect
        key={`qr2-${cycle}`}
        width="5"
        height="5"
        x="16"
        y="3"
        rx="1"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 0.35, delay: 0.08 }}
      />
      <motion.rect
        key={`qr3-${cycle}`}
        width="5"
        height="5"
        x="3"
        y="16"
        rx="1"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 0.35, delay: 0.16 }}
      />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
      <path d="M21 21v.01" />
      <path d="M12 7v3a2 2 0 0 1-2 2H7" />
      <path d="M3 12h.01" />
      <path d="M12 3h.01" />
      <path d="M12 16v.01" />
      <path d="M16 12h1" />
      <path d="M21 12v.01" />
      <path d="M12 21v-1" />
    </IconSvg>
  )
}

/* 22. Wifi — signal arcs cascade upward sequentially */
export function AnimatedWifiIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 3200)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <path d="M12 20h.01" />
      <motion.path
        key={`wf1-${cycle}`}
        d="M8.5 16.429a5 5 0 0 1 7 0"
        initial={{ opacity: 0.2 }}
        animate={{ opacity: [0.2, 1, 1] }}
        transition={{ duration: 0.4 }}
      />
      <motion.path
        key={`wf2-${cycle}`}
        d="M5 12.859a10 10 0 0 1 14 0"
        initial={{ opacity: 0.2 }}
        animate={{ opacity: [0.2, 1, 1] }}
        transition={{ duration: 0.4, delay: 0.12 }}
      />
      <motion.path
        key={`wf3-${cycle}`}
        d="M2 8.82a15 15 0 0 1 20 0"
        initial={{ opacity: 0.2 }}
        animate={{ opacity: [0.2, 1, 1] }}
        transition={{ duration: 0.4, delay: 0.24 }}
      />
    </IconSvg>
  )
}

/* 23. WifiOff — slash draws across signal arcs */
export function AnimatedWifiOffIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 3600)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <path d="M12 20h.01" />
      <path d="M8.5 16.429a5 5 0 0 1 7 0" />
      <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
      <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
      <path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
      <path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
      <motion.path
        key={`wfo-${cycle}`}
        d="m2 2 20 20"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      />
    </IconSvg>
  )
}

/* 24. Plus — smooth 90-degree spring spin */
export function AnimatedPlusIcon({
  className,
  ambient = false,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5000)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.g
        key={`pl-${cycle}`}
        initial={{ rotate: -90 }}
        animate={{ rotate: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      >
        <path d="M5 12h14" />
        <path d="M12 5v14" />
      </motion.g>
    </IconSvg>
  )
}

/* 25. CheckCircle — checkmark draws with crisp stroke pathLength */
export function AnimatedCheckCircleIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4400)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <circle cx="12" cy="12" r="10" />
      <motion.path
        key={`cc-${cycle}`}
        d="m9 12 2 2 4-4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      />
    </IconSvg>
  )
}

/* 26. Flag — pennant wave */
export function AnimatedFlagIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 3800)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <line x1="4" x2="4" y1="22" y2="15" />
      <motion.path
        key={`flg-${cycle}`}
        d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"
        animate={{ skewX: [0, -6, 5, -2, 0] }}
        transition={{ duration: 0.72, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '4px', originY: '9px' }}
      />
    </IconSvg>
  )
}

/* 27. RotateCcw — smooth counterclockwise spin */
export function AnimatedRotateCcwIcon({
  className,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(false, active)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.g
        key={`rot-${cycle}`}
        initial={{ rotate: 0 }}
        animate={{ rotate: -360 }}
        transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      >
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </motion.g>
    </IconSvg>
  )
}

/* 28. Sparkles — 4-point star twinkle */
export function AnimatedSparklesIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 4000)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.path
        key={`sp1-${cycle}`}
        d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
        animate={{ scale: [1, 1.12, 0.95, 1], rotate: [0, 12, 0] }}
        transition={{ duration: 0.65, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
      <motion.path
        key={`sp2-${cycle}`}
        d="M20 3v4"
        animate={{ opacity: [0.3, 1, 0.5, 1] }}
        transition={{ duration: 0.55 }}
      />
      <motion.path
        key={`sp3-${cycle}`}
        d="M22 5h-4"
        animate={{ opacity: [0.3, 1, 0.5, 1] }}
        transition={{ duration: 0.55 }}
      />
    </IconSvg>
  )
}

/* 29. Phone — subtle ringing vibration */
export function AnimatedPhoneIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5000)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <motion.path
        key={`ph-${cycle}`}
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
        animate={{ rotate: [0, -10, 10, -7, 5, 0] }}
        transition={{ duration: 0.62, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '12px', originY: '12px' }}
      />
    </IconSvg>
  )
}

/* 30. Mail — envelope flap opens subtly */
export function AnimatedMailIcon({
  className,
  ambient = true,
  active,
}: AnimatedIconProps) {
  const { cycle, trigger } = useIconTrigger(ambient, active, 5000)
  return (
    <IconSvg className={className} onTrigger={trigger}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <motion.path
        key={`ml-${cycle}`}
        d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
        initial={{ pathLength: 0.2 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
    </IconSvg>
  )
}
