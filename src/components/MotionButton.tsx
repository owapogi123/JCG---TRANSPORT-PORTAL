import { type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'

interface MotionButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant
  icon?: ReactNode
  trailingArrow?: boolean
  loading?: boolean
  fullWidth?: boolean
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'neu-fill-orange text-white border border-white/15',
  secondary: 'neu-pressable text-neu-strong',
  outline: 'neu-pressable text-neu',
  ghost: 'bg-transparent text-neu-muted hover:text-neu-strong',
}

/**
 * Tactile Neumorphic button wrapper used by Launcher & Auth flows.
 */
export function MotionButton({
  variant = 'primary',
  icon,
  trailingArrow = false,
  loading = false,
  fullWidth = true,
  disabled,
  className = '',
  children,
  ...props
}: MotionButtonProps) {
  const isDisabled = disabled || loading

  return (
    <motion.button
      type={props.type ?? 'button'}
      disabled={isDisabled}
      whileTap={isDisabled ? undefined : { scale: 0.974 }}
      transition={{ type: 'spring', stiffness: 520, damping: 28, mass: 0.65 }}
      className={[
        'group relative inline-flex h-[52px] items-center justify-center gap-2.5 overflow-hidden rounded-[16px] px-5 text-[15px] font-semibold tracking-[-0.015em] select-none touch-manipulation',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--neu-bg)]',
        'disabled:cursor-not-allowed disabled:opacity-45',
        fullWidth ? 'w-full' : 'w-auto',
        variantClasses[variant],
        className,
      ].join(' ')}
      {...props}
    >
      {variant === 'primary' && !isDisabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[46%] rounded-t-[inherit] bg-gradient-to-b from-white/22 to-transparent"
        />
      )}

      {loading ? (
        <Loader2 className="h-[18px] w-[18px] animate-spin" />
      ) : (
        <span className="relative z-10 inline-flex items-center gap-2.5">
          {icon && <span className="flex shrink-0 items-center justify-center">{icon}</span>}
          <span className="truncate">{children}</span>
          {trailingArrow && (
            <ArrowRight className="ml-0.5 h-4 w-4 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-1" />
          )}
        </span>
      )}
    </motion.button>
  )
}
