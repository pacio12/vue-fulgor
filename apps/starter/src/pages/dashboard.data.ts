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
  { label: 'Tutti i siti', value: 'all' },
  { label: 'Varese Plant', value: 'varese' },
  { label: 'Milano Warehouse', value: 'milano' },
  { label: 'Como Office', value: 'como' },
]

export const periodOptions = [
  { label: 'Oggi', value: 'today' },
  { label: 'Ultimi 7 giorni', value: '7d' },
  { label: 'Ultimi 30 giorni', value: '30d' },
]

export const metrics: Metric[] = [
  {
    id: 'devices',
    label: 'Dispositivi online',
    value: '86 / 100',
    change: '+3,2%',
    comparison: 'rispetto a ieri',
    icon: 'server',
    variant: 'success',
  },
  {
    id: 'alerts',
    label: 'Allarmi attivi',
    value: '14',
    change: '3 critici',
    comparison: 'richiedono attenzione',
    icon: 'bell',
    variant: 'danger',
  },
  {
    id: 'energy',
    label: 'Consumo energetico',
    value: '12.842 kWh',
    change: '−8,4%',
    comparison: 'rispetto al periodo precedente',
    icon: 'activity',
    variant: 'success',
  },
  {
    id: 'maintenance',
    label: 'Manutenzioni',
    value: '6',
    change: '2 imminenti',
    comparison: 'nei prossimi 7 giorni',
    icon: 'settings',
    variant: 'info',
  },
]

export const energySeries = [
  { label: 'Lun', value: 1740 },
  { label: 'Mar', value: 1890 },
  { label: 'Mer', value: 1650 },
  { label: 'Gio', value: 2020 },
  { label: 'Ven', value: 1840 },
  { label: 'Sab', value: 1410 },
  { label: 'Dom', value: 1292 },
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
    title: 'Soglia di temperatura superata',
    device: 'Sensor A-12',
    area: 'Production Line 2',
    status: 'open',
    statusLabel: 'Aperto',
    time: '10:42',
  },
  {
    id: 2,
    severity: 'warning',
    title: 'Connessione instabile',
    device: 'Gateway G-04',
    area: 'Warehouse',
    status: 'acknowledged',
    statusLabel: 'Preso in carico',
    time: '09:18',
  },
  {
    id: 3,
    severity: 'info',
    title: 'Manutenzione completata',
    device: 'Pump P-03',
    area: 'Utilities',
    status: 'resolved',
    statusLabel: 'Risolto',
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
    lastUpdate: '12 secondi fa',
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
    lastUpdate: '28 secondi fa',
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
    lastUpdate: '18 minuti fa',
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
    lastUpdate: '43 secondi fa',
    icon: 'activity' as IconName,
  },
]