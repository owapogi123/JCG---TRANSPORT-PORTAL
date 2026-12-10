import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronRight, X } from 'lucide-react'
import {
  AnimatedClockIcon,
  AnimatedLockIcon,
  AnimatedLogInIcon,
  AnimatedLogOutIcon,
  AnimatedMapPinIcon,
  AnimatedPlusIcon,
  AnimatedRadarIcon,
} from '../icons/AnimatedIcons'
import {
  GARAGE_SITES,
  STANDARD_ROUTES,
  type ActiveTrip,
  type GarageSiteId,
  type StandardRoute,
} from '../../data/mockDriverData'
import { Button } from '../ui/button'
import { playTone } from '../../lib/soundFx'

interface DriverHomeTabProps {
  driverName: string
  driverId: string
  detectedSite: GarageSiteId
  onChangeSite: (site: GarageSiteId) => void
  isClockedIn: boolean
  clockedInSite: GarageSiteId | null
  clockedInTime: string | null
  lastClockOutTime: string | null
  onToggleAttendance: () => void
  activeTrip: ActiveTrip
  onOpenTrip: () => void
  onCreateWalkInTrip: (route: StandardRoute, landmarkNotes: string) => void
}

export function DriverHomeTab({
  driverName,
  driverId,
  detectedSite,
  onChangeSite,
  isClockedIn,
  clockedInSite,
  clockedInTime,
  lastClockOutTime,
  onToggleAttendance,
  activeTrip,
  onOpenTrip,
  onCreateWalkInTrip,
}: DriverHomeTabProps) {
  const [walkInOpen, setWalkInOpen] = useState(false)
  const [selectedRouteId, setSelectedRouteId] = useState<string>(STANDARD_ROUTES[0].id)
  const [landmarkNotes, setLandmarkNotes] = useState('')

  const activeSiteInfo = GARAGE_SITES[clockedInSite ?? detectedSite]

  const handleLockWalkIn = () => {
    const route =
      STANDARD_ROUTES.find((r) => r.id === selectedRouteId) ?? STANDARD_ROUTES[0]
    onCreateWalkInTrip(route, landmarkNotes.trim())
    setWalkInOpen(false)
    setLandmarkNotes('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      className="space-y-5 px-4 pb-28"
    >
      {/* Sculpted Header */}
      <div className="px-1 pt-0.5">
        <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--accent-orange)] uppercase">
          {driverId} · {isClockedIn ? 'Active Shift' : 'Standby'}
        </p>
        <h1 className="mt-0.5 text-[29px] leading-[1.12] font-bold tracking-[-0.035em] text-neu-strong">
          Hi, {driverName}
        </h1>
      </div>

      {/* Sculpted Geofenced Attendance Card */}
      <section className="neu-raised rounded-[26px] p-4 space-y-4">
        {/* Top Row with Recessed Icon Well (HEATING card style) */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span
              className="neu-inset-sm flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px]"
              style={{
                color: isClockedIn ? 'var(--accent-cobalt)' : 'var(--accent-orange)',
              }}
            >
              <AnimatedRadarIcon className="h-[18px] w-[18px]" ambient />
            </span>
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.015em] text-neu-strong">
                Geofenced Attendance
              </h2>
              <p className="text-[11.5px] text-neu-muted">
                GPS-verified · Dual-Site Clock
              </p>
            </div>
          </div>

          <span
            className="neu-inset-sm inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap"
            style={{
              color: isClockedIn ? 'var(--accent-cobalt)' : 'var(--neu-ink-muted)',
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: isClockedIn
                  ? 'var(--accent-cobalt)'
                  : 'var(--neu-ink-subtle)',
              }}
            />
            {isClockedIn ? 'On Duty' : 'Off Duty'}
          </span>
        </div>

        {/* Carved Segmented Control: Site A | Site B (ACCOUNT | CLIENT reference style) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1 text-[11px]">
            <span className="font-bold tracking-[0.08em] text-neu-subtle uppercase">
              Garage Zone
            </span>
            <span className="font-semibold text-[var(--accent-jade)]">
              Inside Geofence
            </span>
          </div>

          <div className="neu-inset grid grid-cols-2 rounded-[16px] p-1">
            {(['SITE_A', 'SITE_B'] as GarageSiteId[]).map((siteId) => {
              const site = GARAGE_SITES[siteId]
              const selected = (isClockedIn ? clockedInSite : detectedSite) === siteId
              return (
                <button
                  key={siteId}
                  type="button"
                  disabled={isClockedIn}
                  onClick={() => {
                    playTone('select')
                    onChangeSite(siteId)
                  }}
                  className={[
                    'relative flex flex-col items-center justify-center rounded-[12px] py-2 text-center transition-colors select-none touch-manipulation',
                    selected ? 'text-neu-strong' : 'text-neu-muted',
                    isClockedIn && !selected ? 'opacity-45' : '',
                  ].join(' ')}
                >
                  {selected && (
                    <motion.span
                      layoutId="garage-site-pill"
                      transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                      className="neu-raised-sm absolute inset-0 rounded-[12px]"
                    />
                  )}
                  <span className="relative z-10 text-[12.5px] font-bold tracking-[0.03em] uppercase">
                    {site.shortLabel}
                  </span>
                  <span className="relative z-10 text-[10.5px] text-neu-muted">
                    {siteId === 'SITE_A' ? 'Mountain Top' : 'Foot Semi-Garage'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Carved GPS Readout Well */}
        <div className="neu-inset-sm flex items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-[12px]">
          <div className="flex min-w-0 items-center gap-2 text-neu">
            <AnimatedMapPinIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-orange)]" ambient />
            <span className="truncate font-medium">{activeSiteInfo.subtitle}</span>
          </div>
          <span className="shrink-0 font-mono text-[11px] font-semibold text-neu-muted whitespace-nowrap tabular-nums">
            {isClockedIn && clockedInTime
              ? `In ${clockedInTime}`
              : lastClockOutTime
                ? `Out ${lastClockOutTime}`
                : 'Ready'}
          </span>
        </div>

        {/* Tactile Colored Time-In (Swiss Cobalt) & Time-Out (Vermilion Crimson) */}
        <AnimatePresence mode="wait" initial={false}>
          {!isClockedIn ? (
            <motion.div
              key="wrap-time-in"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <Button variant="cobalt" size="lg" fullWidth onClick={onToggleAttendance}>
                <AnimatedLogInIcon className="h-[18px] w-[18px]" ambient />
                <span>Time-In · {GARAGE_SITES[detectedSite].shortLabel}</span>
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="wrap-time-out"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <Button variant="crimson" size="lg" fullWidth onClick={onToggleAttendance}>
                <AnimatedLogOutIcon className="h-[18px] w-[18px]" ambient />
                <span>
                  Time-Out · {GARAGE_SITES[clockedInSite ?? detectedSite].shortLabel}
                </span>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Active Assigned Trip Card */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-bold tracking-[0.14em] text-neu-subtle uppercase">
            Assigned Trip
          </h3>
          <span className="font-mono text-[11.5px] font-semibold text-neu-muted">
            #{activeTrip.tripId}
          </span>
        </div>

        <div className="neu-raised rounded-[26px] p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="neu-inset-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-neu-strong">
              <AnimatedLockIcon className="h-3 w-3 text-[var(--accent-orange)]" ambient />
              {activeTrip.source === 'PRE_BOOKED' ? 'Pre-Booked' : 'Walk-In'}
            </span>

            <StageTag stage={activeTrip.stage} />
          </div>

          <div>
            <p className="text-[16.5px] leading-snug font-bold tracking-[-0.02em] text-neu-strong">
              {activeTrip.route.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-neu-muted">
              <span className="inline-flex items-center gap-1">
                <AnimatedClockIcon className="h-3.5 w-3.5" ambient />
                {activeTrip.scheduledTime}
              </span>
              <span>·</span>
              <span>{activeTrip.clientName}</span>
              <span>·</span>
              <span>{activeTrip.route.distanceKm} km</span>
            </div>
          </div>

          {activeTrip.landmarkNotes && (
            <p className="neu-inset-sm rounded-[14px] px-3.5 py-2.5 text-[12px] leading-relaxed text-neu-muted">
              {activeTrip.landmarkNotes}
            </p>
          )}

          <Button variant="orange" size="lg" fullWidth onClick={onOpenTrip}>
            <span>Open Locked Trip</span>
            <ChevronRight className="h-[18px] w-[18px]" />
          </Button>
        </div>
      </section>

      {/* Walk-In / Urgent Trip Trigger */}
      <section className="space-y-2">
        <Button variant="neu" size="lg" fullWidth onClick={() => setWalkInOpen(true)}>
          <AnimatedPlusIcon className="h-[18px] w-[18px] text-[var(--accent-orange)]" ambient />
          <span>Start Walk-In Trip</span>
        </Button>
        <p className="text-center text-[11.5px] text-neu-subtle">
          Generates a 6-digit Trip Code locked to the master route list
        </p>
      </section>

      {/* Neumorphic Bottom Sheet: New Walk-In Trip */}
      <AnimatePresence>
        {walkInOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWalkInOpen(false)}
              className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[3px]"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="neu-sheet fixed right-0 bottom-0 left-0 z-50 mx-auto max-w-[430px] rounded-t-[30px] px-5 pt-3 pb-7"
            >
              <div className="neu-inset-sm mx-auto mb-4 h-1.5 w-11 rounded-full" />

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[18px] font-bold tracking-[-0.02em] text-neu-strong">
                    New Walk-In Trip
                  </h3>
                  <p className="text-[12px] text-neu-muted">
                    Select from Standardized Route Master List
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setWalkInOpen(false)}
                  className="neu-pressable flex h-9 w-9 items-center justify-center rounded-full text-neu-muted"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <div className="mt-4 max-h-[240px] space-y-2.5 overflow-y-auto p-1">
                {STANDARD_ROUTES.map((route) => {
                  const active = selectedRouteId === route.id
                  return (
                    <motion.button
                      key={route.id}
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={() => {
                        playTone('select')
                        setSelectedRouteId(route.id)
                      }}
                      className={[
                        'flex w-full items-center justify-between rounded-[16px] p-3.5 text-left transition-all',
                        active ? 'neu-inset-sm' : 'neu-raised-sm',
                      ].join(' ')}
                    >
                      <div className="pr-3">
                        <div className="flex items-center gap-2">
                          <span className="text-[10.5px] font-bold tracking-[0.06em] text-[var(--accent-orange)] uppercase">
                            {route.code}
                          </span>
                          <span className="text-[11px] text-neu-muted">
                            {route.estimatedDuration} · {route.distanceKm} km
                          </span>
                        </div>
                        <p className="mt-0.5 text-[13.5px] font-semibold text-neu-strong">
                          {route.name}
                        </p>
                      </div>
                      <span
                        className={[
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                          active
                            ? 'neu-fill-orange text-white'
                            : 'neu-inset-sm text-transparent',
                        ].join(' ')}
                      >
                        {active && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </motion.button>
                  )
                })}
              </div>

              <div className="mt-4 space-y-1.5">
                <label className="block px-1 text-[11px] font-bold tracking-[0.08em] text-neu-subtle uppercase">
                  Landmark / Drop-Off Notes
                </label>
                <div className="neu-inset rounded-[15px] px-3.5">
                  <input
                    type="text"
                    value={landmarkNotes}
                    onChange={(e) => setLandmarkNotes(e.target.value)}
                    placeholder="e.g. Gate 2 near loading ramp"
                    className="h-[46px] w-full bg-transparent text-[14px] text-neu-strong placeholder:text-neu-subtle focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <Button variant="orange" size="lg" fullWidth onClick={handleLockWalkIn}>
                  <AnimatedLockIcon className="h-4 w-4" ambient />
                  <span>Lock Route &amp; Generate Code</span>
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function StageTag({ stage }: { stage: ActiveTrip['stage'] }) {
  const map: Record<ActiveTrip['stage'], { label: string; color: string }> = {
    LOCKED: { label: 'Ready', color: 'var(--neu-ink-muted)' },
    DEPARTED: { label: 'Departed', color: 'var(--accent-cobalt)' },
    ARRIVED: { label: 'Arrived', color: 'var(--accent-orange)' },
    COMPLETED: { label: 'Completed', color: 'var(--accent-jade)' },
  }
  const { label, color } = map[stage]
  return (
    <span
      className="neu-inset-sm rounded-full px-2.5 py-1 text-[11px] font-bold"
      style={{ color }}
    >
      {label}
    </span>
  )
}
