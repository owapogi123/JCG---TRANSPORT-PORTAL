import { motion } from 'framer-motion'
import {
  AnimatedMoonIcon,
  AnimatedSunIcon,
  AnimatedVolumeIcon,
  AnimatedVolumeOffIcon,
} from './icons/AnimatedIcons'
import { useTheme } from '../context/ThemeContext'
import { playTone, useSoundPreference } from '../lib/soundFx'

/**
 * Top-left Neumorphic Light/Dark pill switch paired with a tactile
 * Hardware Button-Tone (Sound VFX) toggle.
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { soundEnabled, toggleSound } = useSoundPreference()
  const isDark = theme === 'dark'

  const handleToggleTheme = () => {
    playTone(isDark ? 'toggleOff' : 'toggleOn')
    toggleTheme()
  }

  return (
    <div className="fixed top-3 left-3 z-50 flex items-center gap-1.5">
      {/* Light / Dark Neumorphic Pill Switch */}
      <motion.button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleToggleTheme}
        whileTap={{ scale: 0.94 }}
        className={[
          'flex h-[34px] w-[58px] items-center rounded-full p-[3px] transition-all duration-300 select-none touch-manipulation focus:outline-none',
          isDark ? 'neu-fill-orange' : 'neu-inset-sm',
        ].join(' ')}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          className={[
            'flex h-[28px] w-[28px] items-center justify-center rounded-full shadow-[2px_2px_6px_rgba(0,0,0,0.22)]',
            isDark
              ? 'ml-auto bg-[#232833] text-[var(--accent-orange)]'
              : 'neu-raised-sm mr-auto text-[var(--accent-orange)]',
          ].join(' ')}
        >
          {isDark ? (
            <AnimatedMoonIcon className="h-3.5 w-3.5" active={isDark} />
          ) : (
            <AnimatedSunIcon className="h-3.5 w-3.5" active={!isDark} />
          )}
        </motion.span>
      </motion.button>

      {/* Tactile Button-Tone Sound Switch */}
      <motion.button
        type="button"
        aria-pressed={soundEnabled}
        aria-label={soundEnabled ? 'Mute button tones' : 'Enable button tones'}
        title={soundEnabled ? 'Button tones: ON' : 'Button tones: OFF'}
        onMouseDown={(e) => e.preventDefault()}
        onClick={toggleSound}
        whileTap={{ scale: 0.9 }}
        className={[
          'flex h-[34px] w-[34px] items-center justify-center rounded-full transition-all select-none touch-manipulation focus:outline-none',
          soundEnabled
            ? 'neu-raised-sm text-[var(--accent-orange)]'
            : 'neu-inset-sm text-neu-subtle',
        ].join(' ')}
      >
        {soundEnabled ? (
          <AnimatedVolumeIcon className="h-3.5 w-3.5" ambient active={soundEnabled} />
        ) : (
          <AnimatedVolumeOffIcon className="h-3.5 w-3.5" active={!soundEnabled} />
        )}
      </motion.button>
    </div>
  )
}
