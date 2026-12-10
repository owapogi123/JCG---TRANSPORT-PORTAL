import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { playTone } from '../../lib/soundFx'

export interface NeuSelectOption {
  value: string
  label: string
  badge?: string
  meta?: string
}

interface NeuSelectProps {
  label?: string
  value: string
  options: NeuSelectOption[]
  onChange: (value: string) => void
  placeholder?: string
}

/**
 * Custom sculpted Neumorphic dropdown replacing raw browser <select>.
 * Features carved trigger well, rotating extruded chevron orb, smooth Framer Motion
 * spring drawer menu, staggered option reveal, and tactile selection tones.
 */
export function NeuSelect({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
}: NeuSelectProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const listboxId = useId()

  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const handleToggle = () => {
    playTone(open ? 'toggleOff' : 'tap')
    setOpen((prev) => !prev)
  }

  const handleSelect = (optionValue: string) => {
    playTone('select')
    onChange(optionValue)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      {label && (
        <label className="block px-1 text-[11px] font-bold tracking-[0.08em] text-neu-subtle uppercase">
          {label}
        </label>
      )}

      {/* Carved Neumorphic Dropdown Trigger */}
      <motion.button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        whileTap={{ scale: 0.985 }}
        onClick={handleToggle}
        className={[
          'flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[16px] px-3.5 py-2.5 text-left transition-all duration-200 select-none touch-manipulation focus:outline-none',
          open
            ? 'neu-inset ring-2 ring-[var(--accent-orange)]/35'
            : 'neu-inset hover:brightness-[1.01]',
        ].join(' ')}
      >
        <div className="min-w-0 flex-1">
          {selected?.badge && (
            <span className="mb-0.5 inline-block text-[10px] font-bold tracking-[0.08em] text-[var(--accent-orange)] uppercase">
              {selected.badge}
              {selected.meta ? ` · ${selected.meta}` : ''}
            </span>
          )}
          <p className="truncate text-[14px] font-semibold text-neu-strong">
            {selected ? selected.label : placeholder}
          </p>
        </div>

        {/* Extruded circular chevron well that rotates smoothly */}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className={[
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors',
            open
              ? 'neu-fill-orange text-white'
              : 'neu-raised-sm text-neu-muted',
          ].join(' ')}
        >
          <ChevronDown className="h-4 w-4 stroke-[2.4]" />
        </motion.span>
      </motion.button>

      {/* Smooth Animated Sculpted Dropdown Panel (Inline expanding tray — never clipped inside sheets!) */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="overflow-hidden"
          >
            <div className="neu-raised mt-2 max-h-[228px] space-y-1.5 overflow-y-auto rounded-[20px] p-2">
              {options.map((opt, idx) => {
                const isSelected = opt.value === value
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: idx * 0.028,
                      type: 'spring',
                      stiffness: 460,
                      damping: 32,
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelect(opt.value)}
                    className={[
                      'flex w-full items-center justify-between gap-3 rounded-[14px] px-3 py-2.5 text-left transition-all select-none touch-manipulation',
                      isSelected
                        ? 'neu-inset-sm'
                        : 'hover:bg-[var(--neu-surface-sunken)]/55',
                    ].join(' ')}
                  >
                    <div className="min-w-0 flex-1">
                      {(opt.badge || opt.meta) && (
                        <div className="flex items-center gap-1.5">
                          {opt.badge && (
                            <span
                              className="text-[10px] font-bold tracking-[0.07em] uppercase"
                              style={{
                                color: isSelected
                                  ? 'var(--accent-orange)'
                                  : 'var(--neu-ink-subtle)',
                              }}
                            >
                              {opt.badge}
                            </span>
                          )}
                          {opt.meta && (
                            <span className="text-[10.5px] text-neu-muted">
                              · {opt.meta}
                            </span>
                          )}
                        </div>
                      )}
                      <p
                        className={[
                          'truncate text-[13.5px] tracking-[-0.01em]',
                          isSelected
                            ? 'font-bold text-neu-strong'
                            : 'font-medium text-neu',
                        ].join(' ')}
                      >
                        {opt.label}
                      </p>
                    </div>

                    {/* Glowing Tangerine Check Indicator */}
                    <span
                      className={[
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all',
                        isSelected
                          ? 'neu-fill-orange text-white'
                          : 'neu-inset-sm text-transparent',
                      ].join(' ')}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
