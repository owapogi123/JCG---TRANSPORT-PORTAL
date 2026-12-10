import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Delete } from 'lucide-react'
import { AnimatedCarIcon, AnimatedPhoneIcon } from './icons/AnimatedIcons'
import { Button } from './ui/button'
import { DriverApp } from './driver/DriverApp'
import { playTone } from '../lib/soundFx'

interface DriverLoginScreenProps {
  onBack: () => void
}

const PIN_LENGTH = 4

export function DriverLoginScreen({ onBack }: DriverLoginScreenProps) {
  const [driverId, setDriverId] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [shakePin, setShakePin] = useState(false)
  const [loading, setLoading] = useState(false)
  const [signedInDriver, setSignedInDriver] = useState<string | null>(null)

  const handleDigit = (digit: string) => {
    playTone('keypad')
    setError(null)
    if (pin.length < PIN_LENGTH) {
      setPin((prev) => prev + digit)
    }
  }

  const handleBackspace = () => {
    playTone('tap')
    setError(null)
    setPin((prev) => prev.slice(0, -1))
  }

  const handleClear = () => {
    playTone('toggleOff')
    setError(null)
    setPin('')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!driverId.trim()) {
      setError('Enter your phone number or Driver ID')
      return
    }
    if (pin.length < PIN_LENGTH) {
      setError(`Enter your ${PIN_LENGTH}-digit PIN`)
      setShakePin(true)
      window.setTimeout(() => setShakePin(false), 400)
      return
    }

    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSignedInDriver(driverId.trim())
    }, 400)
  }

  if (signedInDriver) {
    return (
      <DriverApp
        driverId={signedInDriver}
        onSignOut={() => {
          setSignedInDriver(null)
          setPin('')
        }}
      />
    )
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
          <AnimatedCarIcon className="h-3.5 w-3.5 text-[var(--accent-orange)]" ambient />
          Driver App
        </span>
      </div>

      <motion.form
        key="driver-login-form"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mt-6 flex flex-1 flex-col justify-between"
      >
        <div className="space-y-5">
          {/* Header */}
          <div className="space-y-1 px-0.5">
            <h1 className="text-[28px] font-bold tracking-[-0.035em] text-neu-strong">
              Driver Sign In
            </h1>
            <p className="text-[13.5px] text-neu-muted">
              Enter your Phone / Driver ID and 4-digit PIN
            </p>
          </div>

          {/* Carved Sunken Input Well */}
          <div className="space-y-2">
            <label
              htmlFor="driver-id"
              className="block px-1 text-[11.5px] font-bold tracking-[0.08em] text-neu-subtle uppercase"
            >
              Phone or Driver ID
            </label>
            <div className="neu-inset flex h-[52px] items-center rounded-[16px] px-4">
              <AnimatedPhoneIcon className="mr-3 h-4 w-4 shrink-0 text-neu-subtle" ambient />
              <input
                id="driver-id"
                type="text"
                value={driverId}
                onChange={(e) => {
                  setError(null)
                  setDriverId(e.target.value)
                }}
                placeholder="e.g. 0917 123 4567 or DRV-04"
                className="w-full bg-transparent text-[14.5px] font-medium text-neu-strong placeholder:font-normal placeholder:text-neu-subtle focus:outline-none"
              />
            </div>
          </div>

          {/* Carved 4-Digit PIN Wells */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11.5px] font-bold tracking-[0.08em] text-neu-subtle uppercase">
                4-Digit PIN
              </span>
              {pin.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-[12px] font-semibold text-[var(--accent-orange)]"
                >
                  Clear
                </button>
              )}
            </div>

            <motion.div
              animate={shakePin ? { x: [-8, 8, -6, 6, -2, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-4 gap-3"
            >
              {Array.from({ length: PIN_LENGTH }).map((_, idx) => {
                const filled = idx < pin.length
                return (
                  <div
                    key={idx}
                    className="neu-inset-sm flex h-[56px] items-center justify-center rounded-[16px]"
                  >
                    <AnimatePresence mode="popLayout">
                      {filled && (
                        <motion.span
                          key={`dot-${idx}`}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 600, damping: 26 }}
                          className="h-3.5 w-3.5 rounded-full bg-[var(--accent-orange)] shadow-[0_0_10px_var(--accent-orange-glow)]"
                        />
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </motion.div>

            {/* Error Message */}
            <div className="min-h-[18px] px-1">
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[12.5px] font-semibold text-[var(--accent-crimson)]"
                >
                  {error}
                </motion.p>
              )}
            </div>

            {/* Tactile Sculpted Neumorphic Keypad (echoing the square tiles in reference) */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <motion.button
                  key={num}
                  type="button"
                  onClick={() => handleDigit(num)}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 560, damping: 30 }}
                  className="neu-pressable flex h-[52px] items-center justify-center rounded-[16px] text-[19px] font-bold text-neu-strong tabular-nums select-none touch-manipulation"
                >
                  {num}
                </motion.button>
              ))}

              <motion.button
                type="button"
                onClick={handleClear}
                whileTap={{ scale: 0.94 }}
                className="neu-pressable flex h-[52px] items-center justify-center rounded-[16px] text-[12.5px] font-semibold text-neu-muted select-none touch-manipulation"
              >
                Reset
              </motion.button>

              <motion.button
                type="button"
                onClick={() => handleDigit('0')}
                whileTap={{ scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 560, damping: 30 }}
                className="neu-pressable flex h-[52px] items-center justify-center rounded-[16px] text-[19px] font-bold text-neu-strong tabular-nums select-none touch-manipulation"
              >
                0
              </motion.button>

              <motion.button
                type="button"
                onClick={handleBackspace}
                whileTap={{ scale: 0.94 }}
                aria-label="Backspace"
                className="neu-pressable flex h-[52px] items-center justify-center rounded-[16px] text-neu select-none touch-manipulation"
              >
                <Delete className="h-5 w-5" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="space-y-3 pt-6">
          <Button type="submit" variant="orange" size="lg" fullWidth loading={loading}>
            <span>Sign In to Driver App</span>
          </Button>
          <button
            type="button"
            onClick={() => setSignedInDriver('DRV-04')}
            className="w-full py-1 text-center text-[12.5px] font-semibold text-neu-muted transition-colors hover:text-[var(--accent-orange)]"
          >
            Quick Demo Sign In (DRV-04)
          </button>
        </div>
      </motion.form>
    </motion.div>
  )
}
