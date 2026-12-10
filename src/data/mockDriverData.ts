export type GarageSiteId = 'SITE_A' | 'SITE_B'

export interface GarageSite {
  id: GarageSiteId
  shortLabel: string
  name: string
  subtitle: string
  coords: string
}

export interface StandardRoute {
  id: string
  code: string
  name: string
  origin: string
  destination: string
  estimatedDuration: string
  distanceKm: number
  destCoords: string
}

export type TripStage = 'LOCKED' | 'DEPARTED' | 'ARRIVED' | 'COMPLETED'

export interface StageLog {
  timestamp: string
  coords: string
  syncState: 'SYNCED' | 'PENDING'
}

export interface RouteChangeRequest {
  id: string
  requestedBy: 'DRIVER' | 'CLIENT'
  newRouteName: string
  reason: string
  status: 'PENDING' | 'CONFIRMED' | 'DECLINED'
  timestamp: string
}

export interface ActiveTrip {
  tripId: string
  tripCode: string
  source: 'PRE_BOOKED' | 'WALK_IN'
  route: StandardRoute
  clientName: string
  scheduledTime: string
  landmarkNotes: string
  stage: TripStage
  logs: Partial<Record<'DEPARTED' | 'ARRIVED' | 'COMPLETED', StageLog>>
  routeChanges: RouteChangeRequest[]
}

export interface OfflineQueueItem {
  id: string
  type: 'ATTENDANCE' | 'TRIP_EVENT' | 'ROUTE_CHANGE'
  label: string
  detail: string
  timestamp: string
  coords: string
  synced: boolean
}

export interface ActivityTripRecord {
  id: string
  cutoff: 'DEC_1_15' | 'NOV_16_30'
  date: string
  routeName: string
  site: GarageSiteId
  durationHours: number
  overtimeReward: number
  synced: boolean
}

export const GARAGE_SITES: Record<GarageSiteId, GarageSite> = {
  SITE_A: {
    id: 'SITE_A',
    shortLabel: 'Site A',
    name: 'Site A · Mountain Top',
    subtitle: 'Mountain Top Main Garage',
    coords: '16.4128° N, 120.5960° E',
  },
  SITE_B: {
    id: 'SITE_B',
    shortLabel: 'Site B',
    name: 'Site B · Foot Semi-Garage',
    subtitle: 'Foot of the Mountain Semi-Garage',
    coords: '16.3642° N, 120.5514° E',
  },
}

export const STANDARD_ROUTES: StandardRoute[] = [
  {
    id: 'rt-01',
    code: 'RT-101',
    name: 'Site B → Poblacion Commercial Hub',
    origin: 'Foot Semi-Garage (Site B)',
    destination: 'Poblacion Commercial Hub',
    estimatedDuration: '42 min',
    distanceKm: 18.4,
    destCoords: '16.4023, 120.5960',
  },
  {
    id: 'rt-02',
    code: 'RT-102',
    name: 'Site A → Provincial Distribution Depot',
    origin: 'Mountain Top Main Garage (Site A)',
    destination: 'Provincial Distribution Depot',
    estimatedDuration: '1 hr 10 min',
    distanceKm: 31.2,
    destCoords: '16.3891, 120.6145',
  },
  {
    id: 'rt-03',
    code: 'RT-103',
    name: 'Site B → San Roque Cold Storage',
    origin: 'Foot Semi-Garage (Site B)',
    destination: 'San Roque Cold Storage',
    estimatedDuration: '35 min',
    distanceKm: 14.8,
    destCoords: '16.3418, 120.5782',
  },
  {
    id: 'rt-04',
    code: 'RT-104',
    name: 'Site A → Highland Trading Post',
    origin: 'Mountain Top Main Garage (Site A)',
    destination: 'Highland Trading Post',
    estimatedDuration: '50 min',
    distanceKm: 22.6,
    destCoords: '16.4510, 120.5880',
  },
]

export const INITIAL_ACTIVE_TRIP: ActiveTrip = {
  tripId: 'TRP-482910',
  tripCode: '482910',
  source: 'PRE_BOOKED',
  route: STANDARD_ROUTES[0],
  clientName: 'M. Santos Trading',
  scheduledTime: '08:30 AM',
  landmarkNotes: 'Enter via East Gate loading bay beside the blue warehouse.',
  stage: 'LOCKED',
  logs: {},
  routeChanges: [
    {
      id: 'rc-1',
      requestedBy: 'CLIENT',
      newRouteName: 'Extra Stop: Brgy. San Roque Warehouse',
      reason: 'Additional 4 crates for drop-off before main hub',
      status: 'PENDING',
      timestamp: '08:18 AM',
    },
  ],
}

export const INITIAL_QUEUE_ITEMS: OfflineQueueItem[] = [
  {
    id: 'q-1',
    type: 'ATTENDANCE',
    label: 'Time-In · Site B',
    detail: 'Foot of the Mountain Semi-Garage',
    timestamp: '06:42:18 AM',
    coords: '16.3642° N, 120.5514° E',
    synced: true,
  },
]

export const ACTIVITY_RECORDS: ActivityTripRecord[] = [
  {
    id: 'act-1',
    cutoff: 'DEC_1_15',
    date: 'Today · 07:45 AM',
    routeName: 'Site B → San Roque Cold Storage',
    site: 'SITE_B',
    durationHours: 2.5,
    overtimeReward: 350,
    synced: true,
  },
  {
    id: 'act-2',
    cutoff: 'DEC_1_15',
    date: 'Dec 9 · 04:20 PM',
    routeName: 'Site A → Highland Trading Post',
    site: 'SITE_A',
    durationHours: 4.0,
    overtimeReward: 500,
    synced: true,
  },
  {
    id: 'act-3',
    cutoff: 'DEC_1_15',
    date: 'Dec 8 · 01:10 PM',
    routeName: 'Site B → Poblacion Commercial Hub',
    site: 'SITE_B',
    durationHours: 3.0,
    overtimeReward: 0,
    synced: true,
  },
  {
    id: 'act-4',
    cutoff: 'DEC_1_15',
    date: 'Dec 7 · 06:05 PM',
    routeName: 'Site A → Provincial Distribution Depot',
    site: 'SITE_A',
    durationHours: 5.5,
    overtimeReward: 600,
    synced: true,
  },
  {
    id: 'act-5',
    cutoff: 'NOV_16_30',
    date: 'Nov 29 · 05:30 PM',
    routeName: 'Site A → Provincial Distribution Depot',
    site: 'SITE_A',
    durationHours: 6.0,
    overtimeReward: 450,
    synced: true,
  },
  {
    id: 'act-6',
    cutoff: 'NOV_16_30',
    date: 'Nov 27 · 02:15 PM',
    routeName: 'Site B → Poblacion Commercial Hub',
    site: 'SITE_B',
    durationHours: 3.5,
    overtimeReward: 250,
    synced: true,
  },
]

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatPreciseTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function generateTripCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}
