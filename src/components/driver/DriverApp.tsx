import { useState, type ComponentType } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import {
  AnimatedClipboardIcon,
  AnimatedHomeIcon,
  AnimatedLogOutIcon,
  AnimatedMapPinIcon,
  AnimatedNavigationIcon,
  AnimatedWifiIcon,
  AnimatedWifiOffIcon,
  type AnimatedIconProps,
} from '../icons/AnimatedIcons'
import {
  GARAGE_SITES,
  INITIAL_ACTIVE_TRIP,
  INITIAL_QUEUE_ITEMS,
  formatCurrentTime,
  formatPreciseTime,
  generateTripCode,
  type ActiveTrip,
  type ActivityTripRecord,
  type GarageSiteId,
  type OfflineQueueItem,
  type StandardRoute,
} from '../../data/mockDriverData'
import { DriverHomeTab } from './DriverHomeTab'
import { DriverTripTab } from './DriverTripTab'
import { DriverActivityTab } from './DriverActivityTab'
import { playTone } from '../../lib/soundFx'

type DriverTab = 'home' | 'trip' | 'activity'

interface DriverAppProps {
  driverId: string
  onSignOut: () => void
}

export function DriverApp({ driverId, onSignOut }: DriverAppProps) {
  const [activeTab, setActiveTab] = useState<DriverTab>('home')

  // Offline-first simulation state
  const [isOffline, setIsOffline] = useState(false)
  const [queueSheetOpen, setQueueSheetOpen] = useState(false)
  const [queueItems, setQueueItems] = useState<OfflineQueueItem[]>(INITIAL_QUEUE_ITEMS)

  // Dual-site attendance state
  const [detectedSite, setDetectedSite] = useState<GarageSiteId>('SITE_B')
  const [isClockedIn, setIsClockedIn] = useState(false)
  const [clockedInSite, setClockedInSite] = useState<GarageSiteId | null>(null)
  const [clockedInTime, setClockedInTime] = useState<string | null>(null)
  const [lastClockOutTime, setLastClockOutTime] = useState<string | null>(null)

  // Active locked trip & extra completed records
  const [activeTrip, setActiveTrip] = useState<ActiveTrip>(INITIAL_ACTIVE_TRIP)
  const [extraCompleted, setExtraCompleted] = useState<ActivityTripRecord[]>([])

  const pendingCount = queueItems.filter((item) => !item.synced).length
  const activeSite = GARAGE_SITES[clockedInSite ?? detectedSite]

  const pushQueueEvent = (
    type: OfflineQueueItem['type'],
    label: string,
    detail: string,
    coords: string
  ) => {
    const newItem: OfflineQueueItem = {
      id: `q-${Date.now()}`,
      type,
      label,
      detail,
      timestamp: formatPreciseTime(),
      coords,
      synced: !isOffline,
    }
    setQueueItems((prev) => [newItem, ...prev])
  }

  const handleToggleAttendance = () => {
    const nowShort = formatCurrentTime()
    if (!isClockedIn) {
      setIsClockedIn(true)
      setClockedInSite(detectedSite)
      setClockedInTime(nowShort)
      pushQueueEvent(
        'ATTENDANCE',
        `Time-In · ${GARAGE_SITES[detectedSite].shortLabel}`,
        GARAGE_SITES[detectedSite].subtitle,
        GARAGE_SITES[detectedSite].coords
      )
    } else {
      const siteUsed = clockedInSite ?? detectedSite
      setIsClockedIn(false)
      setClockedInSite(null)
      setLastClockOutTime(nowShort)
      pushQueueEvent(
        'ATTENDANCE',
        `Time-Out · ${GARAGE_SITES[siteUsed].shortLabel}`,
        GARAGE_SITES[siteUsed].subtitle,
        GARAGE_SITES[siteUsed].coords
      )
    }
  }

  const handleCreateWalkInTrip = (route: StandardRoute, landmarkNotes: string) => {
    const code = generateTripCode()
    setActiveTrip({
      tripId: `TRP-${code}`,
      tripCode: code,
      source: 'WALK_IN',
      route,
      clientName: 'Walk-In Client',
      scheduledTime: `Now · ${formatCurrentTime()}`,
      landmarkNotes,
      stage: 'LOCKED',
      logs: {},
      routeChanges: [],
    })
    pushQueueEvent(
      'TRIP_EVENT',
      `Walk-In Locked · #${code}`,
      route.name,
      GARAGE_SITES[detectedSite].coords
    )
    setActiveTab('trip')
  }

  const handleAdvanceStage = (nextStage: 'DEPARTED' | 'ARRIVED' | 'COMPLETED') => {
    const timestamp = formatCurrentTime()
    const coords = activeSite.coords

    setActiveTrip((prev) => ({
      ...prev,
      stage: nextStage,
      logs: {
        ...prev.logs,
        [nextStage]: {
          timestamp,
          coords,
          syncState: isOffline ? 'PENDING' : 'SYNCED',
        },
      },
    }))

    pushQueueEvent(
      'TRIP_EVENT',
      `Trip ${nextStage.charAt(0) + nextStage.slice(1).toLowerCase()}`,
      activeTrip.route.name,
      coords
    )

    if (nextStage === 'COMPLETED') {
      setExtraCompleted((prev) => [
        {
          id: `act-${Date.now()}`,
          cutoff: 'DEC_1_15',
          date: `Just now · ${timestamp}`,
          routeName: activeTrip.route.name,
          site: clockedInSite ?? detectedSite,
          durationHours: 1.5,
          overtimeReward: 0,
          synced: !isOffline,
        },
        ...prev,
      ])
    }
  }

  const handleResetDemoTrip = () => {
    setActiveTrip(INITIAL_ACTIVE_TRIP)
  }

  const handleRespondRouteChange = (
    requestId: string,
    decision: 'CONFIRMED' | 'DECLINED'
  ) => {
    setActiveTrip((prev) => ({
      ...prev,
      routeChanges: prev.routeChanges.map((rc) =>
        rc.id === requestId ? { ...rc, status: decision } : rc
      ),
    }))
    pushQueueEvent(
      'ROUTE_CHANGE',
      decision === 'CONFIRMED' ? 'Confirmed Route Change' : 'Declined Route Change',
      `Trip #${activeTrip.tripCode}`,
      activeSite.coords
    )
  }

  const handleRequestRouteChange = (newRouteName: string, reason: string) => {
    const nowShort = formatCurrentTime()
    setActiveTrip((prev) => ({
      ...prev,
      routeChanges: [
        {
          id: `rc-${Date.now()}`,
          requestedBy: 'DRIVER',
          newRouteName,
          reason,
          status: 'PENDING',
          timestamp: nowShort,
        },
        ...prev.routeChanges,
      ],
    }))
    pushQueueEvent('ROUTE_CHANGE', 'Requested Route Change', newRouteName, activeSite.coords)
  }

  const handleToggleOfflineMode = () => {
    const nextOffline = !isOffline
    playTone(nextOffline ? 'crimson' : 'cobalt')
    setIsOffline(nextOffline)
    if (!nextOffline) {
      setQueueItems((prev) => prev.map((item) => ({ ...item, synced: true })))
      setActiveTrip((prev) => {
        const updatedLogs = { ...prev.logs }
        ;(['DEPARTED', 'ARRIVED', 'COMPLETED'] as const).forEach((k) => {
          if (updatedLogs[k]) {
            updatedLogs[k] = { ...updatedLogs[k]!, syncState: 'SYNCED' }
          }
        })
        return { ...prev, logs: updatedLogs }
      })
    }
  }

  const tabs: {
    id: DriverTab
    label: string
    icon: ComponentType<AnimatedIconProps>
    badge?: boolean
  }[] = [
    { id: 'home', label: 'Home', icon: AnimatedHomeIcon },
    {
      id: 'trip',
      label: 'Trip',
      icon: AnimatedNavigationIcon,
      badge: activeTrip.stage !== 'COMPLETED',
    },
    { id: 'activity', label: 'Activity', icon: AnimatedClipboardIcon },
  ]

  const isOfflineState = isOffline || pendingCount > 0

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col bg-[var(--neu-bg)] transition-colors duration-300">
      {/* Sticky Neumorphic Top Bar */}
      <header className="sticky top-0 z-30 border-b border-neu-divider bg-[var(--neu-bg)]/92 px-4 pt-14 pb-3 backdrop-blur-md transition-colors duration-300">
        <div className="flex items-center justify-between gap-2">
          {/* Sculpted Sync / Offline Status Chip */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playTone('tap')
              setQueueSheetOpen(true)
            }}
            className="neu-pressable inline-flex h-[36px] items-center gap-2 rounded-full px-3.5 text-[12px] font-semibold tracking-[-0.01em] text-neu-strong select-none touch-manipulation"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              {isOfflineState && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-crimson)] opacity-60" />
              )}
              <span
                className="relative inline-flex h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: isOfflineState
                    ? 'var(--accent-crimson)'
                    : 'var(--accent-cobalt)',
                  boxShadow: isOfflineState
                    ? '0 0 8px var(--accent-crimson-glow)'
                    : '0 0 8px var(--accent-cobalt-glow)',
                }}
              />
            </span>
            <span>{isOfflineState ? 'Offline' : 'Synced'}</span>
            {pendingCount > 0 && (
              <span className="rounded-full bg-[var(--accent-crimson)] px-1.5 py-0.5 text-[10px] leading-none font-bold text-white tabular-nums">
                {pendingCount}
              </span>
            )}
          </motion.button>

          {/* Right: Site Tag + Circular Extruded Sign Out */}
          <div className="flex items-center gap-2">
            <span className="neu-raised-sm inline-flex h-[36px] items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold text-neu-strong">
              <AnimatedMapPinIcon className="h-3.5 w-3.5 text-[var(--accent-orange)]" ambient />
              <span>{activeSite.shortLabel}</span>
            </span>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="neu-pressable flex h-[36px] w-[36px] items-center justify-center rounded-full text-neu-muted transition-colors hover:text-[var(--accent-crimson)]"
            >
              <AnimatedLogOutIcon className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Scrollable Screen Area */}
      <div className="flex-1 pt-4">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <DriverHomeTab
              key="driver-home"
              driverName="Marco"
              driverId={driverId}
              detectedSite={detectedSite}
              onChangeSite={setDetectedSite}
              isClockedIn={isClockedIn}
              clockedInSite={clockedInSite}
              clockedInTime={clockedInTime}
              lastClockOutTime={lastClockOutTime}
              onToggleAttendance={handleToggleAttendance}
              activeTrip={activeTrip}
              onOpenTrip={() => setActiveTab('trip')}
              onCreateWalkInTrip={handleCreateWalkInTrip}
            />
          )}

          {activeTab === 'trip' && (
            <DriverTripTab
              key="driver-trip"
              trip={activeTrip}
              isOffline={isOffline}
              onAdvanceStage={handleAdvanceStage}
              onResetDemoTrip={handleResetDemoTrip}
              onRespondRouteChange={handleRespondRouteChange}
              onRequestRouteChange={handleRequestRouteChange}
            />
          )}

          {activeTab === 'activity' && (
            <DriverActivityTab
              key="driver-activity"
              extraCompletedRecords={extraCompleted}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Floating Sculpted Neumorphic Bottom Dock (Active tab sinks into carved well) */}
      <div className="pointer-events-none fixed right-0 bottom-3 left-0 z-40 mx-auto max-w-[430px] px-4">
        <nav
          aria-label="Driver navigation"
          className="neu-raised-lg pointer-events-auto rounded-[24px] p-2"
        >
          <div className="grid grid-cols-3 items-center gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    playTone('select')
                    setActiveTab(tab.id)
                  }}
                  className={[
                    'relative flex flex-col items-center justify-center rounded-[16px] py-2 transition-all duration-150 select-none touch-manipulation focus:outline-none',
                    active ? 'neu-inset-sm text-[var(--accent-orange)]' : 'text-neu-muted',
                  ].join(' ')}
                >
                  <div className="relative">
                    <Icon
                      className="h-[20px] w-[20px]"
                      active={active}
                      ambient={active}
                    />
                    {tab.badge && !active && (
                      <span
                        className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-[var(--accent-orange)]"
                        style={{ boxShadow: '0 0 6px var(--accent-orange-glow)' }}
                      />
                    )}
                  </div>
                  <span className="mt-0.5 text-[10.5px] font-bold tracking-[0.02em]">
                    {tab.label}
                  </span>
                </motion.button>
              )
            })}
          </div>
        </nav>
      </div>

      {/* Sculpted Neumorphic Bottom Sheet: Offline Queue & Auto-Sync Engine */}
      <AnimatePresence>
        {queueSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQueueSheetOpen(false)}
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
                    Sync &amp; Offline Queue
                  </h3>
                  <p className="text-[12px] text-neu-muted">
                    IndexedDB local storage · Chronological upload
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setQueueSheetOpen(false)}
                  className="neu-pressable flex h-9 w-9 items-center justify-center rounded-full text-neu-muted"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              {/* NEU-Style Tactile Signal Toggle Row */}
              <div className="neu-raised mt-4 flex items-center justify-between gap-3 rounded-[20px] p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="neu-inset-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px]"
                    style={{
                      color: isOffline ? 'var(--accent-crimson)' : 'var(--accent-cobalt)',
                    }}
                  >
                    {isOffline ? (
                      <AnimatedWifiOffIcon className="h-4 w-4" ambient />
                    ) : (
                      <AnimatedWifiIcon className="h-4 w-4" ambient />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-neu-strong">
                      {isOffline ? 'Offline Dead Zone' : 'Signal Online'}
                    </p>
                    <p className="truncate text-[11.5px] text-neu-muted">
                      {isOffline ? 'Queueing locally' : 'Auto-sync active'}
                    </p>
                  </div>
                </div>

                {/* Sculpted Hardware Pill Toggle (straight from NEU kit) */}
                <motion.button
                  type="button"
                  role="switch"
                  aria-checked={isOffline}
                  aria-label="Toggle offline mode"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleToggleOfflineMode}
                  className={[
                    'flex h-[32px] w-[58px] shrink-0 items-center rounded-full p-[3px] transition-all duration-300',
                    isOffline ? 'neu-fill-crimson' : 'neu-inset-sm',
                  ].join(' ')}
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 520, damping: 32 }}
                    className={[
                      'h-[26px] w-[26px] rounded-full shadow-[2px_2px_6px_rgba(0,0,0,0.22)]',
                      isOffline ? 'ml-auto bg-white' : 'neu-raised-sm mr-auto',
                    ].join(' ')}
                  />
                </motion.button>
              </div>

              {/* Chronological Queue Records */}
              <div className="neu-inset mt-4 max-h-[240px] divide-y divide-[var(--neu-divider)] overflow-y-auto rounded-[20px] p-1">
                {queueItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 px-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-neu-strong">
                        {item.label}
                      </p>
                      <p className="truncate text-[12px] text-neu-muted">
                        {item.detail}
                      </p>
                      <p className="mt-0.5 font-mono text-[10.5px] text-neu-subtle tabular-nums">
                        {item.timestamp} · {item.coords}
                      </p>
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 text-[11px] font-bold whitespace-nowrap"
                      style={{
                        color: item.synced
                          ? 'var(--accent-cobalt)'
                          : 'var(--accent-crimson)',
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: item.synced
                            ? 'var(--accent-cobalt)'
                            : 'var(--accent-crimson)',
                        }}
                      />
                      {item.synced ? 'Synced' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
