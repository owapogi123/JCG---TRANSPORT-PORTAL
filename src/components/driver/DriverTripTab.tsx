import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Share2, X } from 'lucide-react'
import {
  AnimatedAlertIcon,
  AnimatedCheckCircleIcon,
  AnimatedCompassIcon,
  AnimatedFlagIcon,
  AnimatedGitBranchIcon,
  AnimatedLockIcon,
  AnimatedMapPinIcon,
  AnimatedNavigationIcon,
  AnimatedQrCodeIcon,
  AnimatedRotateCcwIcon,
} from '../icons/AnimatedIcons'
import {
  STANDARD_ROUTES,
  type ActiveTrip,
  type TripStage,
} from '../../data/mockDriverData'
import { Button } from '../ui/button'
import { NeuSelect } from '../ui/NeuSelect'
import { playTone } from '../../lib/soundFx'

interface DriverTripTabProps {
  trip: ActiveTrip
  isOffline: boolean
  onAdvanceStage: (nextStage: 'DEPARTED' | 'ARRIVED' | 'COMPLETED') => void
  onResetDemoTrip: () => void
  onRespondRouteChange: (requestId: string, decision: 'CONFIRMED' | 'DECLINED') => void
  onRequestRouteChange: (newRouteName: string, reason: string) => void
}

const STAGE_ORDER: ('DEPARTED' | 'ARRIVED' | 'COMPLETED')[] = [
  'DEPARTED',
  'ARRIVED',
  'COMPLETED',
]

const STAGE_META = {
  DEPARTED: {
    label: 'Departed',
    buttonLabel: 'Mark as Departed',
    helper: 'Step 1 of 3 · Captures departure time & GPS',
    variant: 'cobalt' as const,
    colorVar: 'var(--accent-cobalt)',
    glowVar: 'var(--accent-cobalt-glow)',
    icon: AnimatedNavigationIcon,
  },
  ARRIVED: {
    label: 'Arrived',
    buttonLabel: 'Mark as Arrived',
    helper: 'Step 2 of 3 · Captures arrival at destination',
    variant: 'orange' as const,
    colorVar: 'var(--accent-orange)',
    glowVar: 'var(--accent-orange-glow)',
    icon: AnimatedMapPinIcon,
  },
  COMPLETED: {
    label: 'Completed',
    buttonLabel: 'Mark as Completed',
    helper: 'Step 3 of 3 · Closes trip for client sign-off',
    variant: 'jade' as const,
    colorVar: 'var(--accent-jade)',
    glowVar: 'var(--accent-jade-glow)',
    icon: AnimatedCheckCircleIcon,
  },
} as const

function getNextStage(stage: TripStage): 'DEPARTED' | 'ARRIVED' | 'COMPLETED' | null {
  if (stage === 'LOCKED') return 'DEPARTED'
  if (stage === 'DEPARTED') return 'ARRIVED'
  if (stage === 'ARRIVED') return 'COMPLETED'
  return null
}

function getStageIndex(stage: TripStage): number {
  if (stage === 'LOCKED') return -1
  return STAGE_ORDER.indexOf(stage)
}

export function DriverTripTab({
  trip,
  isOffline,
  onAdvanceStage,
  onResetDemoTrip,
  onRespondRouteChange,
  onRequestRouteChange,
}: DriverTripTabProps) {
  const [navSheetOpen, setNavSheetOpen] = useState(false)
  const [changeSheetOpen, setChangeSheetOpen] = useState(false)
  const [codeSheetOpen, setCodeSheetOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [navToast, setNavToast] = useState<string | null>(null)

  const [detourTarget, setDetourTarget] = useState(STANDARD_ROUTES[2].name)
  const [detourReason, setDetourReason] = useState('')

  const nextStage = getNextStage(trip.stage)
  const currentIdx = getStageIndex(trip.stage)
  const progressPercent =
    currentIdx < 0 ? 4 : currentIdx === 0 ? 34 : currentIdx === 1 ? 67 : 100

  const pendingClientRequests = trip.routeChanges.filter(
    (rc) => rc.requestedBy === 'CLIENT' && rc.status === 'PENDING'
  )

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/?trip=${trip.tripCode}`
    navigator.clipboard?.writeText(shareUrl).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleLaunchNav = (app: 'Google Maps' | 'Waze') => {
    setNavSheetOpen(false)
    setNavToast(`Sent ${trip.route.destCoords} to ${app}`)
    window.setTimeout(() => setNavToast(null), 2600)
  }

  const handleSubmitRouteChange = () => {
    onRequestRouteChange(
      detourTarget,
      detourReason.trim() || 'Road reroute / additional drop-off requested'
    )
    setDetourReason('')
    setChangeSheetOpen(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      className="space-y-4 px-4 pb-28"
    >
      {/* Header Row */}
      <div className="flex items-end justify-between px-1 pt-0.5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-neu-subtle uppercase">
            #{trip.tripId} · {trip.clientName}
          </p>
          <h1 className="mt-0.5 text-[28px] leading-[1.12] font-bold tracking-[-0.035em] text-neu-strong">
            Active Trip
          </h1>
        </div>

        <Button
          variant="neu"
          size="xs"
          onClick={() => setCodeSheetOpen(true)}
          className="rounded-full font-mono"
        >
          <AnimatedQrCodeIcon className="h-3.5 w-3.5 text-[var(--accent-orange)]" ambient />
          <span className="tabular-nums">{trip.tripCode}</span>
        </Button>
      </div>

      {/* Navigation Handoff Toast */}
      <AnimatePresence>
        {navToast && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            className="neu-raised flex items-center gap-2.5 rounded-[16px] px-4 py-3 text-[12.5px] font-semibold text-neu-strong"
          >
            <AnimatedCompassIcon className="h-4 w-4 shrink-0 text-[var(--accent-cobalt)]" ambient />
            <span>{navToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Incoming Route Change Alert — Sculpted Neumorphic Card */}
      <AnimatePresence>
        {pendingClientRequests.map((req) => (
          <motion.div
            key={req.id}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="neu-raised rounded-[24px] p-4"
          >
            <div className="flex items-start gap-3">
              {/* Recessed Crimson Alert Icon Well */}
              <span className="neu-inset-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] text-[var(--accent-crimson)]">
                <AnimatedAlertIcon className="h-[18px] w-[18px]" ambient />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-bold tracking-[0.12em] text-[var(--accent-crimson)] uppercase">
                    Route Change Request
                  </span>
                  <span className="font-mono text-[11px] font-medium text-neu-subtle tabular-nums">
                    {req.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-[14.5px] leading-snug font-bold text-neu-strong">
                  {req.newRouteName}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-neu-muted">
                  {req.reason}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button
                variant="cobalt"
                size="default"
                onClick={() => onRespondRouteChange(req.id, 'CONFIRMED')}
              >
                <Check className="h-4 w-4" />
                <span>Confirm</span>
              </Button>
              <Button
                variant="crimsonText"
                size="default"
                onClick={() => onRespondRouteChange(req.id, 'DECLINED')}
              >
                <span>Decline</span>
              </Button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Locked Route Overview Card */}
      <section className="neu-raised rounded-[24px] p-4">
        <div className="flex items-center justify-between">
          <span className="neu-inset-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-neu-strong">
            <AnimatedLockIcon className="h-3 w-3 text-[var(--accent-orange)]" ambient />
            Locked Route
          </span>
          <span className="text-[12px] font-semibold text-neu-muted">
            {trip.route.code} · {trip.route.estimatedDuration}
          </span>
        </div>

        <div className="mt-4 flex gap-3.5">
          <div className="flex flex-col items-center pt-1.5">
            <span className="h-3 w-3 rounded-full border-2 border-[var(--accent-cobalt)] bg-[var(--neu-bg)]" />
            <span className="my-1 h-7 w-[2px] rounded-full bg-[var(--neu-divider)]" />
            <span
              className="h-3 w-3 rounded-full bg-[var(--accent-orange)]"
              style={{ boxShadow: '0 0 8px var(--accent-orange-glow)' }}
            />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.12em] text-neu-subtle uppercase">
                Origin
              </p>
              <p className="text-[14px] font-semibold text-neu-strong">
                {trip.route.origin}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.12em] text-neu-subtle uppercase">
                Destination
              </p>
              <p className="text-[14.5px] font-bold text-neu-strong">
                {trip.route.destination}
              </p>
            </div>
          </div>
        </div>

        {trip.landmarkNotes && (
          <div className="neu-inset-sm mt-3.5 rounded-[14px] px-3.5 py-2.5 text-[12px] leading-relaxed text-neu-muted">
            <span className="font-bold text-neu-strong">Note: </span>
            {trip.landmarkNotes}
          </div>
        )}
      </section>

      {/* Trip Execution Card: Carved Progress Channel (NEU Slider Style) + Colored Stages */}
      <section className="neu-raised rounded-[24px] p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold tracking-[-0.015em] text-neu-strong">
            Trip Progress
          </h2>
          <span className="font-mono text-[11.5px] font-semibold text-neu-muted tabular-nums">
            {currentIdx < 0 ? '0%' : `${Math.round(((currentIdx + 1) / 3) * 100)}%`}
          </span>
        </div>

        {/* Carved Horizontal Slider Track (echoing the NEU reference sliders) */}
        <div className="neu-inset-sm mt-3.5 h-[14px] w-full rounded-full p-[3px]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-full rounded-full"
            style={{
              background:
                currentIdx >= 2
                  ? 'linear-gradient(90deg, #4b7bff 0%, #ff822e 55%, #18b581 100%)'
                  : currentIdx >= 1
                    ? 'linear-gradient(90deg, #4b7bff 0%, #ff822e 100%)'
                    : 'linear-gradient(90deg, #5180ff 0%, #2a58e4 100%)',
              boxShadow:
                currentIdx >= 1
                  ? '0 0 10px var(--accent-orange-glow)'
                  : '0 0 10px var(--accent-cobalt-glow)',
            }}
          />
        </div>

        {/* 3 Sculpted Step Tiles */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {STAGE_ORDER.map((stageKey, idx) => {
            const meta = STAGE_META[stageKey]
            const log = trip.logs[stageKey]
            const isDone = currentIdx >= idx
            const isNext = nextStage === stageKey

            return (
              <div
                key={stageKey}
                className={[
                  'flex flex-col items-center rounded-[16px] px-2 py-2.5 text-center transition-all',
                  isDone ? 'neu-inset-sm' : isNext ? 'neu-raised-sm' : 'neu-inset-sm opacity-60',
                ].join(' ')}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                  style={
                    isDone
                      ? {
                          backgroundColor: meta.colorVar,
                          boxShadow: `0 0 10px ${meta.glowVar}`,
                        }
                      : isNext
                        ? { backgroundColor: meta.colorVar }
                        : {
                            backgroundColor: 'var(--neu-divider)',
                            color: 'var(--neu-ink-muted)',
                          }
                  }
                >
                  {isDone ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                  ) : (
                    <span className="text-[11px] font-bold">{idx + 1}</span>
                  )}
                </span>
                <span
                  className="mt-1.5 text-[11.5px] font-bold tracking-[-0.01em]"
                  style={{
                    color: isDone || isNext ? meta.colorVar : 'var(--neu-ink-muted)',
                  }}
                >
                  {meta.label}
                </span>
                <span className="mt-0.5 font-mono text-[10px] text-neu-subtle tabular-nums">
                  {log ? log.timestamp : isNext ? 'Next' : '—'}
                </span>
              </div>
            )
          })}
        </div>

        {/* Primary Colored Tactile Stage Button (Cobalt -> Tangerine -> Jade) */}
        <div className="mt-4">
          <AnimatePresence mode="wait" initial={false}>
            {nextStage ? (
              <motion.div
                key={nextStage}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16 }}
                className="space-y-2"
              >
                {(() => {
                  const meta = STAGE_META[nextStage]
                  const Icon = meta.icon
                  return (
                    <>
                      <Button
                        variant={meta.variant}
                        size="lg"
                        fullWidth
                        onClick={() => onAdvanceStage(nextStage)}
                      >
                        <Icon className="h-[18px] w-[18px]" ambient />
                        <span>{meta.buttonLabel}</span>
                      </Button>
                      <p className="text-center text-[11.5px] text-neu-muted">
                        {meta.helper}
                        {isOffline ? ' · Queued offline' : ''}
                      </p>
                    </>
                  )
                })()}
              </motion.div>
            ) : (
              <motion.div
                key="trip-done"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="neu-inset space-y-3 rounded-[18px] p-4 text-center"
              >
                <div className="neu-fill-jade mx-auto flex h-11 w-11 items-center justify-center rounded-full text-white">
                  <AnimatedFlagIcon className="h-5 w-5" ambient />
                </div>
                <div>
                  <p className="text-[15px] font-bold text-neu-strong">
                    Trip Completed &amp; Logged
                  </p>
                  <p className="mt-0.5 text-[12px] text-neu-muted">
                    Ready for client digital sign-off &amp; overtime reward.
                  </p>
                </div>
                <Button variant="neu" size="sm" onClick={onResetDemoTrip}>
                  <AnimatedRotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-orange)]" />
                  <span>Reset Trip (Demo)</span>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Captured Timestamps Log */}
        {Object.keys(trip.logs).length > 0 && (
          <div className="mt-4 space-y-2 border-t border-neu-divider pt-3">
            {STAGE_ORDER.map((stageKey) => {
              const log = trip.logs[stageKey]
              if (!log) return null
              const meta = STAGE_META[stageKey]
              return (
                <div
                  key={stageKey}
                  className="flex items-center justify-between text-[12px]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: meta.colorVar }}
                    />
                    <span className="font-semibold text-neu-strong">{meta.label}</span>
                    <span className="font-mono text-[11px] text-neu-muted tabular-nums">
                      {log.timestamp}
                    </span>
                  </div>
                  <span
                    className="text-[11px] font-bold"
                    style={{
                      color:
                        log.syncState === 'SYNCED'
                          ? 'var(--accent-cobalt)'
                          : 'var(--accent-crimson)',
                    }}
                  >
                    {log.syncState === 'SYNCED' ? 'Synced' : 'Pending'}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Secondary Sculpted Actions: Navigate + Route Change */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="neu"
          size="default"
          fullWidth
          onClick={() => setNavSheetOpen(true)}
        >
          <AnimatedCompassIcon className="h-4 w-4 text-[var(--accent-cobalt)]" ambient />
          <span>Navigate</span>
        </Button>

        <Button
          variant="neu"
          size="default"
          fullWidth
          onClick={() => setChangeSheetOpen(true)}
        >
          <AnimatedGitBranchIcon className="h-4 w-4 text-[var(--accent-crimson)]" ambient />
          <span>Route Change</span>
        </Button>
      </div>

      {/* Route Change Audit Trail */}
      {trip.routeChanges.length > 0 && (
        <section className="neu-raised overflow-hidden rounded-[22px]">
          <div className="border-b border-neu-divider px-4 py-2.5">
            <p className="text-[10.5px] font-bold tracking-[0.12em] text-neu-subtle uppercase">
              Route Change Audit Log
            </p>
          </div>
          <div className="divide-y divide-[var(--neu-divider)]">
            {trip.routeChanges.map((rc) => (
              <div
                key={rc.id}
                className="flex items-center justify-between gap-2 px-4 py-3 text-[12.5px]"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-neu-strong">
                    {rc.newRouteName}
                  </p>
                  <p className="text-[11px] text-neu-muted">
                    By {rc.requestedBy === 'CLIENT' ? 'Client' : 'Driver'} · {rc.timestamp}
                  </p>
                </div>
                <span
                  className="neu-inset-sm shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    color:
                      rc.status === 'CONFIRMED'
                        ? 'var(--accent-jade)'
                        : rc.status === 'DECLINED'
                          ? 'var(--accent-crimson)'
                          : 'var(--accent-orange)',
                  }}
                >
                  {rc.status === 'CONFIRMED'
                    ? 'Confirmed'
                    : rc.status === 'DECLINED'
                      ? 'Declined'
                      : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Neumorphic Action Sheet: Navigate (Google Maps / Waze) */}
      <AnimatePresence>
        {navSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNavSheetOpen(false)}
              className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[3px]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="neu-sheet fixed right-0 bottom-0 left-0 z-50 mx-auto max-w-[430px] space-y-3 rounded-t-[30px] px-5 pt-3 pb-7"
            >
              <div className="neu-inset-sm mx-auto mb-2 h-1.5 w-11 rounded-full" />
              <div className="text-center">
                <p className="text-[15px] font-bold text-neu-strong">
                  Open Destination in Maps
                </p>
                <p className="text-[12px] text-neu-muted tabular-nums">
                  {trip.route.destination} ({trip.route.destCoords})
                </p>
              </div>
              <div className="space-y-2.5 pt-1">
                <Button
                  variant="cobalt"
                  size="lg"
                  fullWidth
                  onClick={() => handleLaunchNav('Google Maps')}
                >
                  Google Maps (Offline Ready)
                </Button>
                <Button
                  variant="neu"
                  size="lg"
                  fullWidth
                  onClick={() => handleLaunchNav('Waze')}
                >
                  Waze Navigation
                </Button>
                <Button
                  variant="crimsonText"
                  size="default"
                  fullWidth
                  onClick={() => setNavSheetOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Neumorphic Bottom Sheet: Request Route Change */}
      <AnimatePresence>
        {changeSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChangeSheetOpen(false)}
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
                    Request Route Change
                  </h3>
                  <p className="text-[12px] text-neu-muted">
                    Requires client confirmation · Audit logged
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    playTone('tap')
                    setChangeSheetOpen(false)
                  }}
                  className="neu-pressable flex h-9 w-9 items-center justify-center rounded-full text-neu-muted"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <div className="mt-4 space-y-3.5">
                <NeuSelect
                  label="New Route / Extra Stop"
                  value={detourTarget}
                  onChange={setDetourTarget}
                  options={[
                    ...STANDARD_ROUTES.map((r) => ({
                      value: r.name,
                      label: r.name,
                      badge: r.code,
                      meta: `${r.estimatedDuration} · ${r.distanceKm} km`,
                    })),
                    {
                      value: 'Extra Stop: Brgy. San Roque Warehouse',
                      label: 'Extra Stop: Brgy. San Roque Warehouse',
                      badge: 'EXTRA STOP',
                      meta: '+12 min detour',
                    },
                  ]}
                />

                <div className="space-y-1.5">
                  <label className="block px-1 text-[11px] font-bold tracking-[0.08em] text-neu-subtle uppercase">
                    Reason / Notes
                  </label>
                  <div className="neu-inset rounded-[15px] px-3.5">
                    <input
                      type="text"
                      value={detourReason}
                      onChange={(e) => setDetourReason(e.target.value)}
                      placeholder="e.g. Road closure detour / extra drop-off"
                      className="h-[46px] w-full bg-transparent text-[14px] text-neu-strong placeholder:text-neu-subtle focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <Button variant="orange" size="lg" fullWidth onClick={handleSubmitRouteChange}>
                  <AnimatedGitBranchIcon className="h-4 w-4" ambient />
                  <span>Send Route Change Request</span>
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Neumorphic Bottom Sheet: Share Trip Code / Magic Link */}
      <AnimatePresence>
        {codeSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCodeSheetOpen(false)}
              className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[3px]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="neu-sheet fixed right-0 bottom-0 left-0 z-50 mx-auto max-w-[430px] rounded-t-[30px] px-5 pt-3 pb-7 text-center"
            >
              <div className="neu-inset-sm mx-auto mb-4 h-1.5 w-11 rounded-full" />
              <div className="flex items-center justify-between text-left">
                <div>
                  <h3 className="text-[18px] font-bold tracking-[-0.02em] text-neu-strong">
                    Pair Client Portal
                  </h3>
                  <p className="text-[12px] text-neu-muted">
                    Loads this exact locked route on client&apos;s phone
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCodeSheetOpen(false)}
                  className="neu-pressable flex h-9 w-9 items-center justify-center rounded-full text-neu-muted"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <div className="neu-inset mt-5 rounded-[22px] p-6">
                <p className="text-[10.5px] font-bold tracking-[0.14em] text-neu-subtle uppercase">
                  6-Digit Trip Code
                </p>
                <p className="mt-1.5 text-[36px] font-bold tracking-[0.16em] text-neu-strong tabular-nums">
                  {trip.tripCode.slice(0, 3)} {trip.tripCode.slice(3)}
                </p>
                <p className="mt-2 text-[12px] text-neu-muted">{trip.route.name}</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button variant="orange" size="default" fullWidth onClick={handleCopyLink}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'Copied' : 'Copy Link'}</span>
                </Button>
                <Button variant="neu" size="default" fullWidth onClick={handleCopyLink}>
                  <Share2 className="h-4 w-4 text-[var(--accent-cobalt)]" />
                  <span>Share</span>
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
