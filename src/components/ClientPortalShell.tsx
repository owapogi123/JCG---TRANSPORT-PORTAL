import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  AnimatedKeyIcon,
  AnimatedLockIcon,
  AnimatedSparklesIcon,
  AnimatedUserIcon,
} from './icons/AnimatedIcons'
import { Button } from './ui/button'

interface ClientPortalShellProps {
  joinedCode: string | null
  onBack: () => void
  onSetCode: (code: string | null) => void
}

export function ClientPortalShell({
  joinedCode,
  onBack,
  onSetCode,
}: ClientPortalShellProps) {
  const [codeInput, setCodeInput] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cleaned = codeInput.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
    if (cleaned.length >= 4) {
      onSetCode(cleaned)
      setCodeInput('')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -18 }}
      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
      className="flex min-h-[100dvh] w-full flex-col px-5 pt-16 pb-7"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <motion.button
          type="button"
          onClick={onBack}
          whileHover={{ x: -2 }}
          whileTap={{ scale: 0.94 }}
          className="inline-flex h-10 items-center gap-1.5 text-[14px] font-semibold text-neu-muted transition-colors hover:text-neu-strong"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </motion.button>

        <span className="neu-raised-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-neu">
          <AnimatedUserIcon className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" ambient />
          Client Portal
        </span>
      </div>

      <div className="mt-8 flex flex-1 flex-col justify-between">
        <div className="space-y-6">
          <div className="space-y-1 px-0.5">
            <h1 className="text-[28px] font-bold tracking-[-0.035em] text-neu-strong">
              {joinedCode ? 'Trip Connected' : 'Client Portal'}
            </h1>
            <p className="text-[13.5px] text-neu-muted">
              {joinedCode
                ? 'No login required — your trip route is locked and synced.'
                : 'Zero-install access via Magic Link or Trip Code.'}
            </p>
          </div>

          {joinedCode ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="neu-raised-lg rounded-[26px] p-4"
            >
              <div className="neu-inset rounded-[18px] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold tracking-[0.12em] text-neu-subtle uppercase">
                    Active Trip Code
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-cobalt-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-cobalt)]">
                    <AnimatedLockIcon className="h-3 w-3" ambient />
                    Route Locked
                  </span>
                </div>
                <p className="mt-2.5 text-[32px] font-bold tracking-[0.16em] text-neu-strong tabular-nums">
                  {joinedCode}
                </p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-neu-muted">
                  Shell ready for Section 3 (Locked Route Verification, Pickup/Drop-Off
                  Timestamps, Overtime Reward &amp; Digital Sign-Off).
                </p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="neu-inset flex h-[54px] items-center rounded-[18px] p-1.5 pl-4">
                <AnimatedKeyIcon className="mr-2.5 h-4 w-4 shrink-0 text-neu-subtle" ambient />
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) =>
                    setCodeInput(
                      e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6)
                    )
                  }
                  placeholder="Enter 6-digit Trip Code"
                  className="w-full bg-transparent text-[14.5px] font-semibold tracking-[0.08em] text-neu-strong tabular-nums placeholder:font-normal placeholder:tracking-normal placeholder:text-neu-subtle focus:outline-none"
                />
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.95 }}
                  className="neu-fill-cobalt ml-2 inline-flex h-[40px] shrink-0 items-center gap-1.5 rounded-[13px] px-4 text-[13px] font-semibold text-white"
                >
                  <span>Join</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </motion.button>
              </div>
            </form>
          )}
        </div>

        <div className="pt-6">
          {joinedCode ? (
            <Button variant="neu" size="lg" fullWidth onClick={() => onSetCode(null)}>
              Enter Another Trip Code
            </Button>
          ) : (
            <Button
              variant="cobalt"
              size="lg"
              fullWidth
              onClick={() => onSetCode('482910')}
            >
              <AnimatedSparklesIcon className="h-4 w-4" ambient />
              <span>Preview Sample Trip (482910)</span>
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
