import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import {
  AnimatedCheckCircleIcon,
  AnimatedLockIcon,
  AnimatedLogOutIcon,
  AnimatedMailIcon,
  AnimatedShieldCheckIcon,
} from './icons/AnimatedIcons'
import { Button } from './ui/button'

interface AdminLoginScreenProps {
  onBack: () => void
}

export function AdminLoginScreen({ onBack }: AdminLoginScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid administrator email address')
      return
    }
    if (password.length < 4) {
      setError('Enter your password')
      return
    }

    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSignedInEmail(email.trim())
    }, 420)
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
          <AnimatedShieldCheckIcon className="h-3.5 w-3.5 text-[var(--accent-jade)]" ambient />
          Owner / Admin
        </span>
      </div>

      <AnimatePresence mode="wait">
        {signedInEmail ? (
          <motion.div
            key="admin-signed-in"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="flex flex-1 flex-col items-center justify-center text-center"
          >
            <div className="neu-raised-lg w-full rounded-[28px] p-6">
              <div className="neu-inset-sm mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-[var(--accent-jade)]">
                <AnimatedCheckCircleIcon className="h-8 w-8" ambient />
              </div>
              <h2 className="text-[22px] font-bold tracking-[-0.03em] text-neu-strong">
                Admin Authenticated
              </h2>
              <p className="mt-1.5 text-[13.5px] text-neu-muted">
                Signed in as{' '}
                <span className="font-semibold text-neu-strong">{signedInEmail}</span>.
                Ready for Section 4 (Fleet Monitor, Reconciliation &amp; Payroll).
              </p>
              <div className="mt-6">
                <Button
                  variant="neu"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    setSignedInEmail(null)
                    setPassword('')
                  }}
                >
                  <AnimatedLogOutIcon className="h-4 w-4 text-[var(--accent-crimson)]" ambient />
                  <span>Sign Out</span>
                </Button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="admin-login-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-8 flex flex-1 flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="space-y-1 px-0.5">
                <h1 className="text-[28px] font-bold tracking-[-0.035em] text-neu-strong">
                  Admin Sign In
                </h1>
                <p className="text-[13.5px] text-neu-muted">
                  Fleet dispatch, reconciliation, and payroll access
                </p>
              </div>

              <div className="neu-raised rounded-[24px] p-5 space-y-5">
                {/* Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="admin-email"
                    className="block px-0.5 text-[11.5px] font-bold tracking-[0.08em] text-neu-subtle uppercase"
                  >
                    Email Address
                  </label>
                  <div className="neu-inset flex h-[50px] items-center rounded-[15px] px-4">
                    <AnimatedMailIcon className="mr-3 h-4 w-4 shrink-0 text-neu-subtle" ambient />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setError(null)
                        setEmail(e.target.value)
                      }}
                      placeholder="owner@jcgtransport.com"
                      className="w-full bg-transparent text-[14.5px] font-medium text-neu-strong placeholder:font-normal placeholder:text-neu-subtle focus:outline-none"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label
                    htmlFor="admin-password"
                    className="block px-0.5 text-[11.5px] font-bold tracking-[0.08em] text-neu-subtle uppercase"
                  >
                    Password
                  </label>
                  <div className="neu-inset flex h-[50px] items-center rounded-[15px] px-4 pr-2">
                    <AnimatedLockIcon className="mr-3 h-4 w-4 shrink-0 text-neu-subtle" ambient />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setError(null)
                        setPassword(e.target.value)
                      }}
                      placeholder="Enter password"
                      className="w-full bg-transparent text-[14.5px] font-medium text-neu-strong placeholder:font-normal placeholder:text-neu-subtle focus:outline-none"
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="neu-raised-sm ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-neu-muted hover:text-neu-strong"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </motion.button>
                  </div>
                </div>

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
            </div>

            <div className="space-y-3 pt-6">
              <Button type="submit" variant="orange" size="lg" fullWidth loading={loading}>
                <span>Sign In to Dashboard</span>
              </Button>
              <p className="text-center text-[11.5px] text-neu-subtle">
                Desktop-optimized dashboard · Mobile preview enabled
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
