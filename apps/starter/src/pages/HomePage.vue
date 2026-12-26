<script setup lang="ts">
import { computed, ref } from 'vue'
import { UiBadge, UiButton, UiCard, UiIcon, UiSelect, UiTable, type UiTableColumn } from '@vue-fulgor/ui'
import { downloadCsv } from '../utils/downloadCsv'
import { formatDate } from '../utils/formatDate'
import {
  alerts,
  devices,
  energyPeriods,
  energyUse,
  maintenance,
  periodOptions,
  siteOptions,
  type Period,
  type SiteId,
} from './dashboard.data'

const site = ref<SiteId | 'all'>('all')
const period = ref<Period>('week')

const siteLabel = computed(() => siteOptions.find((option) => option.value === site.value)!.label)

function atSite<T extends { site: SiteId }>(items: T[]) {
  return items.filter((item) => site.value === 'all' || item.site === site.value)
}

const siteDevices = computed(() => atSite(devices))
const siteAlerts = computed(() => atSite(alerts))
const siteMaintenance = computed(() => atSite(maintenance))

const statuses = {
  online: { label: 'Online', variant: 'success', color: 'bg-vf-success' },
  warning: { label: 'Warning', variant: 'warning', color: 'bg-vf-warning' },
  offline: { label: 'Offline', variant: 'danger', color: 'bg-vf-danger' },
} as const

const alertStatuses = {
  open: { label: 'Open', variant: 'danger' },
  acknowledged: { label: 'Acknowledged', variant: 'warning' },
  resolved: { label: 'Resolved', variant: 'success' },
} as const

const statusCounts = computed(() =>
  (Object.keys(statuses) as (keyof typeof statuses)[]).map((status) => ({
    status,
    ...statuses[status],
    count: siteDevices.value.filter((device) => device.status === status).length,
  })),
)

const energy = computed(() => {
  const uses = (Object.keys(energyUse) as SiteId[])
    .filter((id) => site.value === 'all' || id === site.value)
    .map((id) => energyUse[id][period.value])
  const { labels, subtitle } = energyPeriods[period.value]
  const values = labels.map((_, index) => uses.reduce((sum, use) => sum + use.values[index]!, 0))
  const total = values.reduce((sum, value) => sum + value, 0)
  const previous = uses.reduce((sum, use) => sum + use.previous, 0)
  const highest = Math.max(...values)

  return {
    subtitle,
    total,
    change: total / previous - 1,
    bars: labels.map((label, index) => ({ label, value: values[index]!, share: values[index]! / highest })),
  }
})

const numbers = new Intl.NumberFormat('en')
const changes = new Intl.NumberFormat('en', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
})

const metrics = computed(() => {
  const online = statusCounts.value[0]!.count
  const total = siteDevices.value.length
  const active = siteAlerts.value.filter((alert) => alert.status !== 'resolved')
  const critical = active.filter((alert) => alert.critical).length
  const next = siteMaintenance.value[0]

  return [
    {
      label: 'Devices online',
      value: `${online} / ${total}`,
      badge: online === total ? 'All online' : `${total - online} to check`,
      variant: online === total ? 'success' : 'warning',
    },
    {
      label: 'Active alerts',
      value: String(active.length),
      badge: critical ? `${critical} critical` : 'None critical',
      variant: critical ? 'danger' : 'neutral',
    },
    {
      label: 'Energy consumption',
      value: `${numbers.format(energy.value.total)} kWh`,
      badge: changes.format(energy.value.change),
      variant: energy.value.change > 0 ? 'warning' : 'success',
      note: 'vs previous period',
    },
    {
      label: 'Planned maintenance',
      value: String(siteMaintenance.value.length),
      badge: next ? `Next ${formatDate(next.date)}` : 'None planned',
      variant: next ? 'info' : 'neutral',
    },
  ] as const
})

const deviceColumns: UiTableColumn[] = [
  { key: 'name', label: 'Device', sortable: true },
  { key: 'area', label: 'Area', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'lastUpdate', label: 'Last updated' },
]

function exportDevices() {
  downloadCsv(
    'vue-fulgor-demo-devices',
    ['Device', 'Code', 'Area', 'Status', 'Last updated'],
    siteDevices.value.map((device) => [
      device.name,
      device.code,
      device.area,
      statuses[device.status].label,
      device.lastUpdate,
    ]),
  )
}
</script>

<template>
  <div class="space-y-5">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="ui-title">Operations overview</h1>
        <p class="ui-subtitle">Monitor devices, energy consumption, and infrastructure alarms.</p>
      </div>

      <div class="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
        <UiSelect v-model="site" class="min-w-0 sm:w-48" aria-label="Site" :options="siteOptions" />
        <UiSelect v-model="period" class="min-w-0 sm:w-40" aria-label="Period" :options="periodOptions" />
        <UiButton icon="download" class="col-span-2 w-full sm:w-auto" @click="exportDevices">Export devices</UiButton>
      </div>
    </header>

    <!-- The gaps show the background as lines between the cells. -->
    <section aria-label="Key metrics">
      <dl class="grid grid-cols-2 gap-px overflow-hidden rounded-vf-lg border border-vf-border bg-vf-border xl:grid-cols-4">
        <div v-for="metric in metrics" :key="metric.label" class="flex flex-col gap-2 bg-vf-surface p-4 sm:px-5">
          <dt class="text-vf-sm font-medium text-vf-text-muted">{{ metric.label }}</dt>
          <dd class="text-[1.375rem] leading-tight font-semibold tracking-tight tabular-nums sm:text-vf-2xl">
            {{ metric.value }}
          </dd>
          <dd class="flex flex-wrap items-center gap-2 text-vf-xs text-vf-text-muted">
            <UiBadge :variant="metric.variant">{{ metric.badge }}</UiBadge>
            <span v-if="'note' in metric">{{ metric.note }}</span>
          </dd>
        </div>
      </dl>
    </section>

    <div class="grid gap-5 lg:grid-cols-3">
      <UiCard class="lg:col-span-2" title="Energy consumption" :subtitle="energy.subtitle">
        <ol class="flex">
          <li v-for="bar in energy.bars" :key="bar.label" class="flex-1 text-center text-vf-xs text-vf-text-muted">
            <div class="flex h-48 flex-col items-center justify-end gap-1.5 border-b px-0.75 sm:px-1.25 border-vf-border-control">
              <span class="tabular-nums" :class="{ 'font-semibold text-vf-text': bar.share === 1 }">
                {{ numbers.format(bar.value) }}
              </span>
              <!-- The highest one stands out. -->
              <span
                class="w-full max-w-13 rounded-t-vf-sm"
                :class="bar.share === 1 ? 'bg-vf-primary' : 'bg-vf-chart-base'"
                :style="{ height: `${bar.share * 85}%` }"
              />
            </div>
            <span class="block pt-2">{{ bar.label }}</span>
          </li>
        </ol>
      </UiCard>

      <UiCard title="Device status" :subtitle="`${siteDevices.length} devices, ${siteLabel}`">
        <div class="mb-4 flex h-3.5 gap-0.75" aria-hidden="true">
          <template v-for="item in statusCounts" :key="item.status">
            <span v-if="item.count" class="rounded-vf-sm" :class="item.color" :style="{ flex: item.count }" />
          </template>
        </div>
        <ul class="divide-y divide-vf-border text-vf-md">
          <li v-for="item in statusCounts" :key="item.status" class="flex items-center gap-2.5 py-3 last:pb-0">
            <span class="size-2.5 rounded-vf-sm" :class="item.color" aria-hidden="true" />
            {{ item.label }}
            <strong class="ml-auto font-semibold tabular-nums">{{ item.count }}</strong>
          </li>
        </ul>
      </UiCard>

      <section class="min-w-0 space-y-3 lg:col-span-2 lg:row-span-2" aria-labelledby="devices-title">
        <h2 id="devices-title" class="text-vf-lg font-semibold">Devices</h2>
        <UiTable :columns="deviceColumns" :rows="siteDevices">
          <template #cell-name="{ row }">
            <div class="flex items-center gap-3">
              <UiIcon :name="row.icon" class="shrink-0 text-vf-text-muted" />
              <div>
                <div class="font-medium">{{ row.name }}</div>
                <div class="font-vf-mono text-vf-xs text-vf-text-muted">{{ row.code }}</div>
              </div>
            </div>
          </template>
          <template #cell-status="{ row }">
            <UiBadge :variant="statuses[row.status].variant">{{ statuses[row.status].label }}</UiBadge>
          </template>
        </UiTable>
      </section>

      <UiCard title="Recent alerts" subtitle="Events of the last 24 hours">
        <ul class="divide-y divide-vf-border">
          <li v-for="alert in siteAlerts" :key="alert.id" class="flex gap-3 py-3 first:pt-0 last:pb-0">
            <div class="min-w-0 flex-1">
              <div class="text-vf-md font-medium">{{ alert.title }}</div>
              <div class="mt-0.5 text-vf-sm text-vf-text-muted">{{ alert.source }}</div>
            </div>
            <div class="flex flex-col items-end gap-1">
              <UiBadge :variant="alertStatuses[alert.status].variant">{{ alertStatuses[alert.status].label }}</UiBadge>
              <time class="text-vf-xs text-vf-text-muted tabular-nums">{{ alert.time }}</time>
            </div>
          </li>
        </ul>
      </UiCard>

      <UiCard title="Planned maintenance">
        <ul class="divide-y divide-vf-border">
          <li v-for="item in siteMaintenance" :key="item.id" class="flex gap-3 py-3 first:pt-0 last:pb-0">
            <div class="min-w-0 flex-1">
              <div class="text-vf-md font-medium">{{ item.title }}</div>
              <div class="mt-0.5 text-vf-sm text-vf-text-muted">
                <time :datetime="item.date">{{ formatDate(item.date) }}</time>, {{ item.time }}
              </div>
            </div>
            <UiBadge :variant="item.confirmed ? 'info' : 'neutral'" class="self-start">
              {{ item.confirmed ? 'Scheduled' : 'To confirm' }}
            </UiBadge>
          </li>
        </ul>
      </UiCard>
    </div>
  </div>
</template>
