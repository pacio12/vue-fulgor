import type { IconName } from '@vue-fulgor/ui'

export type SiteId = 'varese' | 'milano' | 'como'
export type DeviceStatus = 'online' | 'warning' | 'offline'
export type Period = 'week' | 'month'

export interface Device {
  id: number
  site: SiteId
  name: string
  code: string
  area: string
  status: DeviceStatus
  lastUpdate: string
  icon: IconName
}

interface EnergyUse {
  /** kWh, one value for each label of the period. */
  values: number[]
  /** Total of the period before. */
  previous: number
}

export const siteOptions: { label: string; value: SiteId | 'all' }[] = [
  { label: 'All sites', value: 'all' },
  { label: 'Varese Plant', value: 'varese' },
  { label: 'Milano Warehouse', value: 'milano' },
  { label: 'Como Office', value: 'como' },
]

export const periodOptions: { label: string; value: Period }[] = [
  { label: 'Last 7 days', value: 'week' },
  { label: 'Last 4 weeks', value: 'month' },
]

export const energyPeriods: Record<Period, { subtitle: string; labels: string[] }> = {
  week: { subtitle: 'Daily total in kWh, last 7 days', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  month: { subtitle: 'Weekly total in kWh, last 4 weeks', labels: ['30 Nov', '7 Dec', '14 Dec', '21 Dec'] },
}

export const energyUse: Record<SiteId, Record<Period, EnergyUse>> = {
  varese: {
    week: { values: [1040, 1130, 985, 1210, 1100, 820, 742], previous: 7760 },
    month: { values: [7510, 7890, 7760, 7027], previous: 31200 },
  },
  milano: {
    week: { values: [480, 520, 455, 560, 505, 390, 370], previous: 3500 },
    month: { values: [3390, 3610, 3500, 3280], previous: 14350 },
  },
  como: {
    week: { values: [220, 240, 210, 250, 235, 200, 180], previous: 1668 },
    month: { values: [1720, 1695, 1668, 1535], previous: 6800 },
  },
}

export const devices: Device[] = [
  { id: 1, site: 'varese', name: 'Temperature Sensor A-12', code: 'SNS-A12', area: 'Production Line 2', status: 'warning', lastUpdate: '12 seconds ago', icon: 'activity' },
  { id: 2, site: 'varese', name: 'Hydraulic Pump P-03', code: 'PMP-P03', area: 'Utilities', status: 'online', lastUpdate: '28 seconds ago', icon: 'settings' },
  { id: 3, site: 'varese', name: 'Line Controller C-01', code: 'CTR-C01', area: 'Production Line 1', status: 'online', lastUpdate: '9 seconds ago', icon: 'cpu' },
  { id: 4, site: 'varese', name: 'Energy Meter E-02', code: 'MTR-E02', area: 'Main switchboard', status: 'online', lastUpdate: '31 seconds ago', icon: 'activity' },
  { id: 5, site: 'varese', name: 'Air Compressor K-07', code: 'CMP-K07', area: 'Utilities', status: 'online', lastUpdate: '40 seconds ago', icon: 'settings' },
  { id: 6, site: 'milano', name: 'Warehouse Gateway G-04', code: 'GTW-G04', area: 'Loading bay', status: 'offline', lastUpdate: '18 minutes ago', icon: 'server' },
  { id: 7, site: 'milano', name: 'Humidity Sensor H-05', code: 'SNS-H05', area: 'Cold storage', status: 'warning', lastUpdate: '2 minutes ago', icon: 'activity' },
  { id: 8, site: 'milano', name: 'Conveyor Drive D-11', code: 'DRV-D11', area: 'Sorting', status: 'online', lastUpdate: '15 seconds ago', icon: 'settings' },
  { id: 9, site: 'milano', name: 'Energy Meter E-05', code: 'MTR-E05', area: 'Main switchboard', status: 'online', lastUpdate: '22 seconds ago', icon: 'activity' },
  { id: 10, site: 'como', name: 'Energy Meter E-08', code: 'MTR-E08', area: 'Main switchboard', status: 'online', lastUpdate: '43 seconds ago', icon: 'activity' },
  { id: 11, site: 'como', name: 'Office Gateway G-02', code: 'GTW-G02', area: 'Server room', status: 'online', lastUpdate: '6 seconds ago', icon: 'server' },
]

export const alerts: {
  id: number
  site: SiteId
  title: string
  source: string
  status: 'open' | 'acknowledged' | 'resolved'
  critical: boolean
  time: string
}[] = [
  { id: 1, site: 'varese', title: 'Temperature threshold exceeded', source: 'Sensor A-12, Production Line 2', status: 'open', critical: true, time: '10:42' },
  { id: 2, site: 'milano', title: 'Connection lost', source: 'Gateway G-04, Loading bay', status: 'open', critical: true, time: '10:24' },
  { id: 3, site: 'milano', title: 'Humidity above target', source: 'Sensor H-05, Cold storage', status: 'acknowledged', critical: false, time: '09:18' },
  { id: 4, site: 'como', title: 'Firmware updated', source: 'Gateway G-02, Server room', status: 'resolved', critical: false, time: '08:35' },
]

export const maintenance: { id: number; site: SiteId; title: string; date: string; time: string; confirmed: boolean }[] = [
  { id: 1, site: 'varese', title: 'Hydraulic pump inspection', date: '2026-12-28', time: '09:00–11:30', confirmed: true },
  { id: 2, site: 'milano', title: 'Gateway replacement', date: '2026-12-29', time: '18:30–19:00', confirmed: false },
  { id: 3, site: 'como', title: 'Meter calibration', date: '2027-01-04', time: '14:00–15:00', confirmed: true },
]
