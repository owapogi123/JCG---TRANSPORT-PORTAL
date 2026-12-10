import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'
import { playTone, type ToneKind } from '../../lib/soundFx'

/**
 * Unified Neumorphic Button System with Tap-Origin Ripple VFX,
 * Specular Light Sweep, Halo Pulse Ring, and Hardware Web Audio Tones.
 */
export const buttonVariants = cva(
  [
    'group relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap font-semibold tracking-[-0.015em]',
    'select-none cursor-pointer touch-manipulation transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--neu-bg)]',
    'disabled:pointer-events-none disabled:opacity-45',
  ].join(' '),
  {
    variants: {
      variant: {
        orange: 'neu-fill-orange text-white border border-white/15',
        cobalt: 'neu-fill-cobalt text-white border border-white/15',
        crimson: 'neu-fill-crimson text-white border border-white/15',
        jade: 'neu-fill-jade text-white border border-white/15',
        neu: 'neu-pressable text-neu-strong',
        inset: 'neu-inset-sm text-neu',
        crimsonText: 'neu-pressable text-[var(--accent-crimson)]',
        cobaltText: 'neu-pressable text-[var(--accent-cobalt)]',
        orangeText: 'neu-pressable text-[var(--accent-orange)]',
        ghost:
          'bg-transparent text-neu-muted hover:text-neu-strong active:opacity-80',
      },
      size: {
        lg: 'h-[52px] rounded-[16px] px-5 text-[15px]',
        default: 'h-[46px] rounded-[14px] px-4 text-[14px]',
        sm: 'h-[38px] rounded-[12px] px-3.5 text-[12.5px]',
        xs: 'h-[34px] rounded-[11px] px-3 text-[12px]',
        icon: 'h-[40px] w-[40px] rounded-[12px]',
      },
    },
    defaultVariants: {
      variant: 'neu',
      size: 'default',
    },
  }
)

interface Ripple {
  id: number
  x: number
  y: number
  size: number
}

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
  fullWidth?: boolean
  tone?: ToneKind | 'none'
  children: React.ReactNode
}

function defaultToneForVariant(variant: ButtonProps['variant']): ToneKind {
  switch (variant) {
    case 'cobalt':
    case 'cobaltText':
      return 'cobalt'
    case 'orange':
    case 'orangeText':
      return 'orange'
    case 'jade':
      return 'jade'
    case 'crimson':
    case 'crimsonText':
      return 'crimson'
    default:
      return 'tap'
  }
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      loading = false,
      fullWidth = false,
      tone,
      disabled,
      onClick,
      onPointerDown,
      children,
      ...props
    },
    ref
  ) => {
    const [ripples, setRipples] = React.useState<Ripple[]>([])
    const [pulseKey, setPulseKey] = React.useState(0)

    const isAccentFill =
      variant === 'orange' ||
      variant === 'cobalt' ||
      variant === 'crimson' ||
      variant === 'jade'

    const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!disabled && !loading) {
        const rect = e.currentTarget.getBoundingClientRect()
        const maxDim = Math.max(rect.width, rect.height) * 2.1
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        const id = Date.now() + Math.random()

        setRipples((prev) => [...prev.slice(-2), { id, x, y, size: maxDim }])
        window.setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id))
        }, 560)

        if (isAccentFill) {
          setPulseKey((k) => k + 1)
        }
      }
      onPointerDown?.(e)
    }

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!disabled && !loading && tone !== 'none') {
        playTone(tone ?? defaultToneForVariant(variant))
      }
      onClick?.(e)
    }

    return (
      <motion.button
        ref={ref}
        type={props.type ?? 'button'}
        disabled={disabled || loading}
        whileHover={disabled || loading ? undefined : { y: -1 }}
        whileTap={disabled || loading ? undefined : { scale: 0.968, y: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 28, mass: 0.65 }}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        className={cn(
          buttonVariants({ variant, size }),
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {/* Upper specular curvature glaze on solid accent buttons */}
        {isAccentFill && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[48%] rounded-t-[inherit] bg-gradient-to-b from-white/24 to-transparent"
          />
        )}

        {/* Diagonal Specular Light-Sweep Shimmer VFX on hover */}
        {!disabled && !loading && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 -translate-x-full skew-x-[-18deg] transition-transform duration-700 ease-out group-hover:translate-x-[130%]',
              isAccentFill
                ? 'bg-gradient-to-r from-transparent via-white/28 to-transparent'
                : 'bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/10'
            )}
          />
        )}

        {/* Luminous Flash Pulse on Accent Click */}
        <AnimatePresence>
          {pulseKey > 0 && isAccentFill && (
            <motion.span
              key={pulseKey}
              aria-hidden="true"
              initial={{ opacity: 0.45, scale: 0.92 }}
              animate={{ opacity: 0, scale: 1.06 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-white/65"
            />
          )}
        </AnimatePresence>

        {/* Exact Tap-Origin Radial Ripple Shockwave VFX */}
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              aria-hidden="true"
              initial={{ opacity: 0.42, scale: 0 }}
              animate={{ opacity: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
              style={{
                left: r.x - r.size / 2,
                top: r.y - r.size / 2,
                width: r.size,
                height: r.size,
                background: isAccentFill
                  ? 'radial-gradient(circle, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0) 70%)'
                  : 'radial-gradient(circle, var(--accent-orange-soft) 0%, transparent 70%)',
              }}
              className="pointer-events-none absolute rounded-full"
            />
          ))}
        </AnimatePresence>

        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {loading ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : children}
        </span>
      </motion.button>
    )
  }
)

Button.displayName = 'Button'
