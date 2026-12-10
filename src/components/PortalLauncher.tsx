import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ChevronRight } from 'lucide-react'
import {
  AnimatedCarIcon,
  AnimatedKeyIcon,
  AnimatedShieldCheckIcon,
  AnimatedUserIcon,
} from './icons/AnimatedIcons'
import { ParticleLogoHero } from './ParticleLogoHero'
import { playTone } from '../lib/soundFx'
import type { ViewRoute } from '../types'

interface PortalLauncherProps {
  onNavigate: (view: ViewRoute) => void
  onJoinTrip: (code: string) => void
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.06,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 380,
      damping: 30,
    },
  },
}

export function PortalLauncher({ onNavigate, onJoinTrip }: PortalLauncherProps) {
  const [tripCode, setTripCode] = useState('')
  const [shakeCode, setShakeCode] = useState(false)
  const [joining, setJoining] = useState(false)

  const handleCodeChange = (raw: string) => {
    const cleaned = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6)
    setTripCode(cleaned)
  }

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (tripCode.trim().length < 4) {
      playTone('crimson')
      setShakeCode(true)
      window.setTimeout(() => setShakeCode(false), 420)
      return
    }
    playTone('orange')
    setJoining(true)
    window.setTimeout(() => {
      setJoining(false)
      onJoinTrip(tripCode.trim())
    }, 340)
  }

  const portals = [
    {
      id: 'driver' as ViewRoute,
      title: 'Driver App',
      subtitle: 'Attendance, GPS & Locked Trips',
      icon: AnimatedCarIcon,
      accentColor: 'var(--accent-orange)',
    },
    {
      id: 'client' as ViewRoute,
      title: 'Client Portal',
      subtitle: 'Zero-Login Verification & Sign-Off',
      icon: AnimatedUserIcon,
      accentColor: 'var(--accent-cobalt)',
    },
    {
      id: 'admin' as ViewRoute,
      title: 'Admin Dashboard',
      subtitle: 'Fleet Dispatch, Audit & Payroll',
      icon: AnimatedShieldCheckIcon,
      accentColor: 'var(--accent-jade)',
    },
  ]

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
      className="flex min-h-[100dvh] w-full flex-col justify-between px-5 pt-16 pb-7"
    >
      {/* Double-Bevel Sculpted Hero Frame (echoing the NEU header tablet in reference) */}
      <motion.div variants={itemVariants} className="pt-1">
        <div className="neu-raised-lg rounded-[28px] p-3">
          <div className="neu-inset rounded-[20px] px-3 pt-1 pb-4">
            <ParticleLogoHero text="JCG" height={168} />
            <p className="text-center text-[10.5px] font-bold tracking-[0.26em] text-[var(--accent-orange)] uppercase">
              Transport Operations
            </p>
          </div>
        </div>
      </motion.div>

      {/* Center / Bottom Interactive Cluster */}
      <div className="mt-5 w-full space-y-4 pb-1">
        {/* Welcome Heading */}
        <motion.div variants={itemVariants} className="space-y-1 text-center">
          <h1 className="text-[28px] leading-[1.12] font-bold tracking-[-0.03em] text-neu-strong">
            Welcome
          </h1>
          <p className="text-[13.5px] text-neu-muted">
            Select your portal or join an active trip
          </p>
        </motion.div>

        {/* Carved Sunken Trip Code Input Well + Tactile Join Button */}
        <motion.form
          variants={itemVariants}
          onSubmit={handleJoinSubmit}
          animate={shakeCode ? { x: [-7, 7, -5, 5, -2, 0] } : { x: 0 }}
          transition={{ duration: 0.36 }}
          className="w-full"
        >
          <div className="neu-inset flex h-[54px] w-full items-center rounded-[18px] p-1.5 pl-4">
            <AnimatedKeyIcon className="mr-2.5 h-4 w-4 shrink-0 text-neu-subtle" />
            <input
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={tripCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              placeholder="Enter Trip Code"
              aria-label="Enter Trip Code"
              className="w-full bg-transparent text-[14.5px] font-semibold tracking-[0.08em] text-neu-strong tabular-nums placeholder:font-normal placeholder:tracking-normal placeholder:text-neu-subtle focus:outline-none"
            />
            <motion.button
              type="submit"
              disabled={joining}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 520, damping: 28 }}
              className={[
                'ml-2 inline-flex h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-[13px] px-4 text-[13px] font-semibold transition-all duration-200 select-none touch-manipulation',
                tripCode.length >= 4
                  ? 'neu-fill-orange text-white'
                  : 'neu-pressable text-neu-muted',
              ].join(' ')}
            >
              <span>{joining ? 'Joining…' : 'Join Trip'}</span>
              {!joining && <ArrowRight className="h-3.5 w-3.5" />}
            </motion.button>
          </div>
        </motion.form>

        {/* Subtle Label Divider */}
        <motion.div variants={itemVariants} className="flex items-center gap-3 px-1">
          <div className="h-px flex-1 bg-[var(--neu-divider)]" />
          <span className="text-[10.5px] font-bold tracking-[0.16em] text-neu-subtle uppercase">
            Portals
          </span>
          <div className="h-px flex-1 bg-[var(--neu-divider)]" />
        </motion.div>

        {/* 3 Sculpted Neumorphic Portal Cards (echoing the HEATING tile in reference) */}
        <motion.div variants={itemVariants} className="space-y-3">
          {portals.map((portal) => {
            const Icon = portal.icon
            return (
              <motion.button
                key={portal.id}
                type="button"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.975 }}
                onClick={() => {
                  playTone('tap')
                  onNavigate(portal.id)
                }}
                className="neu-pressable group flex w-full items-center gap-3.5 rounded-[20px] p-3 text-left select-none touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)]"
              >
                {/* Carved recessed square icon well */}
                <span
                  className="neu-inset-sm flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[14px]"
                  style={{ color: portal.accentColor }}
                >
                  <Icon className="h-[20px] w-[20px]" ambient />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold tracking-[-0.015em] text-neu-strong">
                    {portal.title}
                  </p>
                  <p className="truncate text-[12px] text-neu-muted">
                    {portal.subtitle}
                  </p>
                </div>

                {/* Tiny extruded arrow badge */}
                <span className="neu-raised-sm flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neu-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-neu-strong">
                  <ChevronRight className="h-4 w-4" />
                </span>
              </motion.button>
            )
          })}
        </motion.div>

        <motion.p
          variants={itemVariants}
          className="pt-1 text-center text-[11px] font-medium tracking-[0.02em] text-neu-subtle"
        >
          Tap the particle emblem to ripple · Light &amp; Dark Neumorphic UI
        </motion.p>
      </div>
    </motion.div>
  )
}
