# JCG — Transport Portal

Offline-first mobile transport operations and payroll portal UI for **JCG Transport Service**, built with **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and a Light/Dark **Neumorphic UI** system.

## Implemented So Far
- **Entry & Shared Shell (`/`)**
  - Theme-aware dot-matrix **JCG** particle hero animation
  - Quick 6-digit Trip Code join bar + Portal buttons (`Driver App`, `Client Portal`, `Admin Dashboard`)
  - Driver PIN Login (with sculpted 3×4 keypad), Admin Login, Client Portal entry shell
  - Top-left Light/Dark Neumorphic switch + Hardware Button Tone toggle, and temporary top-right Role Switcher
- **Driver Mobile UI (Section 2)**
  - Persistent Sync Status (`Synced` / `Offline` dead-zone queue drawer) & Site badge
  - Dual-Site Geofenced Attendance (`Site A` / `Site B`, colored `Time-In` & `Time-Out`)
  - Active Locked Trip (`Departed` → `Arrived` → `Completed`), `Navigate` (Google Maps / Waze), `Request Route Change` (custom `NeuSelect` dropdown), and `Confirm / Decline` audit log
  - Activity & Rewards tab with carved weekly output bar chart and cutoff summary

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.
