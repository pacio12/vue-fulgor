import type { IconName } from '@vue-fulgor/ui'

type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral'
  | 'danger'

interface Metric {
  id: string
  label: string
  value: string
  change: string
  comparison: string
  icon: IconName
  variant: BadgeVariant
}

export const siteOptions = [
  { label: 'All sites', value: 'all' },
  { label: 'Varese Plant', value: 'varese' },
  { label: 'Milano Warehouse', value: 'milano' },
  { label: 'Como Office', value: 'como' },
]

export const periodOptions = [
  { label: 'Today', value: 'today' },
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
]

export const energySeries = [
  { label: 'Mon', value: 1740 },
  { label: 'Tue', value: 1890 },
  { label: 'Wed', value: 1650 },
  { label: 'Thu', value: 2020 },
  { label: 'Fri', value: 1840 },
  { label: 'Sat', value: 1410 },
  { label: 'Sun', value: 1292 },
]

const energyTotal = energySeries.reduce((total, day) => total + day.value, 0)

export const energyTotalLabel = `${energyTotal.toLocaleString('en')} kWh`

export const metrics: Metric[] = [
  {
    id: 'devices',
    label: 'Devices online',
    value: '86 / 100',
    change: '+3.2%',
    comparison: 'compared to yesterday',
    icon: 'server',
    variant: 'success',
  },
  {
    id: 'alerts',
    label: 'Active alerts',
    value: '14',
    change: '3 critical',
    comparison: 'require attention',
    icon: 'bell',
    variant: 'danger',
  },
  {
    id: 'energy',
    label: 'Energy consumption',
    value: energyTotalLabel,
    change: '−8.4%',
    comparison: 'compared to the previous period',
    icon: 'activity',
    variant: 'success',
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    value: '6',
    change: '2 upcoming',
    comparison: 'over the next 7 days',
    icon: 'settings',
    variant: 'info',
  },
]

export const statusBreakdown = [
  { label: 'Online', value: 86, status: 'online' },
  { label: 'Warning', value: 9, status: 'warning' },
  { label: 'Offline', value: 5, status: 'offline' },
]

export const alerts = [
  {
    id: 1,
    severity: 'critical',
    title: 'Temperature threshold exceeded',
    device: 'Sensor A-12',
    area: 'Production Line 2',
    status: 'open',
    statusLabel: 'Open',
    time: '10:42',
  },
  {
    id: 2,
    severity: 'warning',
    title: 'Unstable connection',
    device: 'Gateway G-04',
    area: 'Warehouse',
    status: 'acknowledged',
    statusLabel: 'Acknowledged',
    time: '09:18',
  },
  {
    id: 3,
    severity: 'info',
    title: 'Maintenance completed',
    device: 'Pump P-03',
    area: 'Utilities',
    status: 'resolved',
    statusLabel: 'Resolved',
    time: '08:35',
  },
]

export const devices = [
  {
    id: 1,
    site: 'varese',
    name: 'Temperature Sensor A-12',
    code: 'SNS-A12',
    type: 'Temperature sensor',
    area: 'Production Line 2',
    status: 'warning',
    statusLabel: 'Warning',
    lastUpdate: '12 seconds ago',
    icon: 'activity' as IconName,
  },
  {
    id: 2,
    site: 'varese',
    name: 'Hydraulic Pump P-03',
    code: 'PMP-P03',
    type: 'Industrial pump',
    area: 'Utilities',
    status: 'online',
    statusLabel: 'Online',
    lastUpdate: '28 seconds ago',
    icon: 'settings' as IconName,
  },
  {
    id: 3,
    site: 'milano',
    name: 'Warehouse Gateway G-04',
    code: 'GTW-G04',
    type: 'IoT gateway',
    area: 'Warehouse',
    status: 'offline',
    statusLabel: 'Offline',
    lastUpdate: '18 minutes ago',
    icon: 'server' as IconName,
  },
  {
    id: 4,
    site: 'como',
    name: 'Energy Meter E-08',
    code: 'MTR-E08',
    type: 'Energy meter',
    area: 'Main switchboard',
    status: 'online',
    statusLabel: 'Online',
    lastUpdate: '43 seconds ago',
    icon: 'activity' as IconName,
  },
]