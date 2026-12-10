import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { PortalLauncher } from './components/PortalLauncher'
import { DriverLoginScreen } from './components/DriverLoginScreen'
import { AdminLoginScreen } from './components/AdminLoginScreen'
import { ClientPortalShell } from './components/ClientPortalShell'
import { RoleSwitcher } from './components/RoleSwitcher'
import { ThemeToggle } from './components/ThemeToggle'
import type { ViewRoute } from './types'

export default function App() {
  const [activeView, setActiveView] = useState<ViewRoute>('launcher')
  const [joinedTripCode, setJoinedTripCode] = useState<string | null>(null)

  const handleJoinTrip = (code: string) => {
    setJoinedTripCode(code)
    setActiveView('client')
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[var(--neu-bg)] text-neu transition-colors duration-300">
      {/* Tactile Neumorphic Light / Dark Switch (Top-Left) */}
      <ThemeToggle />

      {/* Carved Neumorphic Prototype Role Switcher (Top-Right) */}
      <RoleSwitcher activeView={activeView} onSelect={setActiveView} />

      {/* Mobile-first sculpted Neumorphic viewport */}
      <main className="mx-auto min-h-[100dvh] w-full max-w-[430px] bg-[var(--neu-bg)] transition-colors duration-300">
        <AnimatePresence mode="wait">
          {activeView === 'launcher' && (
            <PortalLauncher
              key="launcher"
              onNavigate={setActiveView}
              onJoinTrip={handleJoinTrip}
            />
          )}

          {activeView === 'driver' && (
            <DriverLoginScreen
              key="driver"
              onBack={() => setActiveView('launcher')}
            />
          )}

          {activeView === 'client' && (
            <ClientPortalShell
              key="client"
              joinedCode={joinedTripCode}
              onBack={() => setActiveView('launcher')}
              onSetCode={setJoinedTripCode}
            />
          )}

          {activeView === 'admin' && (
            <AdminLoginScreen
              key="admin"
              onBack={() => setActiveView('launcher')}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
