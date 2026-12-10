import { useState } from 'react'
import { motion } from 'framer-motion'
import { AnimatedClockIcon, AnimatedMapPinIcon } from '../icons/AnimatedIcons'
import {
  ACTIVITY_RECORDS,
  GARAGE_SITES,
  type ActivityTripRecord,
} from '../../data/mockDriverData'
import { playTone } from '../../lib/soundFx'

interface DriverActivityTabProps {
  extraCompletedRecords: ActivityTripRecord[]
}

const WEEKLY_BARS = [
  { day: 'M', pct: 38 },
  { day: 'T', pct: 54 },
  { day: 'W', pct: 46 },
  { day: 'T', pct: 88, peak: true },
  { day: 'F', pct: 64 },
  { day: 'S', pct: 52 },
  { day: 'S', pct: 32 },
]

export function DriverActivityTab({ extraCompletedRecords }: DriverActivityTabProps) {
  const [cutoff, setCutoff] = useState<'DEC_1_15' | 'NOV_16_30'>('DEC_1_15')

  const allRecords = [...extraCompletedRecords, ...ACTIVITY_RECORDS]
  const filtered = allRecords.filter((r) => r.cutoff === cutoff)

  const totalTrips = filtered.length
  const totalHours = filtered.reduce((acc, r) => acc + r.durationHours, 0)
  const totalRewards = filtered.reduce((acc, r) => acc + r.overtimeReward, 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      className="space-y-5 px-4 pb-28"
    >
      {/* Header */}
      <div className="px-1 pt-0.5">
        <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--accent-orange)] uppercase">
          Cutoff Summary
        </p>
        <h1 className="mt-0.5 text-[28px] leading-[1.12] font-bold tracking-[-0.035em] text-neu-strong">
          Activity
        </h1>
      </div>

      {/* Carved Segmented Control */}
      <div className="neu-inset grid grid-cols-2 rounded-[16px] p-1">
        {[
          { id: 'DEC_1_15' as const, label: 'Dec 1 – 15' },
          { id: 'NOV_16_30' as const, label: 'Nov 16 – 30' },
        ].map((item) => {
          const active = cutoff === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playTone('select')
                setCutoff(item.id)
              }}
              className={[
                'relative h-[38px] rounded-[12px] text-[12.5px] font-bold transition-colors select-none touch-manipulation',
                active ? 'text-[var(--accent-orange)]' : 'text-neu-muted',
              ].join(' ')}
            >
              {active && (
                <motion.span
                  layoutId="activity-cutoff-pill"
                  transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                  className="neu-raised-sm absolute inset-0 rounded-[12px]"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* Signature NEU "Peak Demand" Carved Vertical Bar Card */}
      <section className="neu-raised rounded-[26px] p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-bold text-neu-strong">Weekly Output</p>
            <p className="text-[11px] text-neu-muted">Synced shift hours · Peak Thu</p>
          </div>
          <div className="neu-inset-sm flex h-11 w-11 items-center justify-center rounded-full text-[13px] font-bold text-neu-strong tabular-nums">
            {Math.round(totalHours)}h
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2.5 px-1">
          {WEEKLY_BARS.map((bar, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="neu-inset-sm flex h-[84px] w-[14px] items-end rounded-full p-[2.5px]">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${bar.pct}%` }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 26,
                    delay: i * 0.04,
                  }}
                  className="w-full rounded-full"
                  style={
                    bar.peak
                      ? {
                          background: 'linear-gradient(180deg, #ff9244 0%, #ee650b 100%)',
                          boxShadow: '0 0 10px var(--accent-orange-glow)',
                        }
                      : {
                          background: 'var(--neu-surface-raised)',
                          boxShadow: '1px 1px 3px var(--neu-shadow-dark)',
                        }
                  }
                />
              </div>
              <span
                className="text-[10.5px] font-bold"
                style={{
                  color: bar.peak ? 'var(--accent-orange)' : 'var(--neu-ink-subtle)',
                }}
              >
                {bar.day}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Sculpted KPI Metric Tiles */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="neu-raised rounded-[20px] p-3.5">
          <p className="text-[10.5px] font-bold tracking-[0.06em] text-neu-subtle uppercase">
            Trips
          </p>
          <p className="mt-1 text-[22px] font-bold tracking-[-0.03em] text-neu-strong tabular-nums">
            {totalTrips}
          </p>
        </div>

        <div className="neu-raised rounded-[20px] p-3.5">
          <p className="text-[10.5px] font-bold tracking-[0.06em] text-neu-subtle uppercase">
            Hours
          </p>
          <p className="mt-1 text-[22px] font-bold tracking-[-0.03em] text-[var(--accent-cobalt)] tabular-nums">
            {totalHours.toFixed(1)}
          </p>
        </div>

        <div className="neu-raised rounded-[20px] p-3.5">
          <p className="text-[10.5px] font-bold tracking-[0.06em] text-neu-subtle uppercase">
            OT Pay
          </p>
          <p className="mt-1 text-[19px] font-bold tracking-[-0.03em] text-[var(--accent-jade)] tabular-nums">
            ₱{totalRewards.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Completed Trips Grouped Neumorphic Card */}
      <section className="space-y-2.5">
        <h2 className="px-1 text-[11px] font-bold tracking-[0.14em] text-neu-subtle uppercase">
          Completed Trips ({filtered.length})
        </h2>

        <div className="neu-raised divide-y divide-[var(--neu-divider)] overflow-hidden rounded-[24px]">
          {filtered.map((record) => (
            <div key={record.id} className="px-4 py-3.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[14px] leading-snug font-bold text-neu-strong">
                  {record.routeName}
                </p>
                {record.overtimeReward > 0 && (
                  <span className="neu-inset-sm shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-jade)] tabular-nums">
                    +₱{record.overtimeReward}
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-neu-muted">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1">
                    <AnimatedMapPinIcon className="h-3.5 w-3.5 text-[var(--accent-orange)]" ambient />
                    {GARAGE_SITES[record.site].shortLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <AnimatedClockIcon className="h-3.5 w-3.5" />
                    {record.durationHours.toFixed(1)}h
                  </span>
                  <span>{record.date}</span>
                </div>

                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold"
                  style={{
                    color: record.synced
                      ? 'var(--accent-cobalt)'
                      : 'var(--accent-crimson)',
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: record.synced
                        ? 'var(--accent-cobalt)'
                        : 'var(--accent-crimson)',
                    }}
                  />
                  {record.synced ? 'Synced' : 'Pending'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  )
}
