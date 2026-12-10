import { motion } from 'framer-motion'
import type { ViewRoute } from '../types'
import { playTone } from '../lib/soundFx'

interface RoleSwitcherProps {
  activeView: ViewRoute
  onSelect: (view: ViewRoute) => void
}

const roles: { id: ViewRoute; label: string }[] = [
  { id: 'launcher', label: 'Home' },
  { id: 'driver', label: 'Driver' },
  { id: 'client', label: 'Client' },
  { id: 'admin', label: 'Admin' },
]

/**
 * Carved Neumorphic segmented switcher (echoing the ACCOUNT | CLIENT control
 * from the NEU reference UI kit).
 */
export function RoleSwitcher({ activeView, onSelect }: RoleSwitcherProps) {
  return (
    <nav
      aria-label="Prototype role switcher"
      className="neu-inset-sm fixed top-3 right-3 z-50 flex h-[34px] items-center gap-0.5 rounded-full p-[3px]"
    >
      {roles.map((role) => {
        const isActive = activeView === role.id
        return (
          <motion.button
            key={role.id}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              playTone('select')
              onSelect(role.id)
            }}
            whileTap={{ scale: 0.94 }}
            className={[
              'relative flex h-[28px] items-center rounded-full px-2.5 text-[11px] font-semibold tracking-[0.01em] transition-colors duration-150 select-none touch-manipulation focus:outline-none',
              isActive ? 'text-[var(--accent-orange)]' : 'text-neu-muted hover:text-neu-strong',
            ].join(' ')}
          >
            {isActive && (
              <motion.span
                layoutId="role-switcher-active-pill"
                transition={{ type: 'spring', stiffness: 520, damping: 34 }}
                className="neu-raised-sm absolute inset-0 -z-10 rounded-full"
              />
            )}
            {role.label}
          </motion.button>
        )
      })}
    </nav>
  )
}
