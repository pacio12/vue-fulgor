<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  UiBadge,
  UiButton,
  UiCard,
  UiIcon,
  UiSelect,
} from '@vue-fulgor/ui'

import {
  alerts,
  devices,
  energySeries,
  energyTotalLabel,
  metrics,
  periodOptions,
  siteOptions,
  statusBreakdown,
} from './dashboard.data'

const selectedSite = ref('varese')
const selectedPeriod = ref('7d')

const visibleDevices = computed(() =>
  devices.filter(
    (device) =>
      selectedSite.value === 'all' ||
      device.site === selectedSite.value,
  ),
)

const chartPoints = computed(() => {
  const values = energySeries.map((item) => item.value)
  const maximum = Math.max(...values)
  const minimum = Math.min(...values)
  const range = maximum - minimum || 1

  return energySeries
    .map((item, index) => {
      const x = (index / (energySeries.length - 1)) * 100
      const y = 90 - ((item.value - minimum) / range) * 70

      return `${x},${y}`
    })
    .join(' ')
})

function badgeVariant(
  status: string,
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  const variants = {
    online: 'success',
    warning: 'warning',
    offline: 'danger',
    critical: 'danger',
    acknowledged: 'warning',
    resolved: 'success',
    open: 'danger',
    scheduled: 'info',
  } as const

  return variants[status as keyof typeof variants] ?? 'neutral'
}
</script>

<template>
  <main class="dashboard">
    <header class="dashboard__header">
      <div>
        <div class="dashboard__eyebrow">
          VueFulgor Operations
        </div>

        <h1>Operations overview</h1>

        <p>
          Monitor devices, energy consumption, and infrastructure alarms.
        </p>
      </div>

      <div class="dashboard__actions">
        <UiSelect
          v-model="selectedSite"
          :options="siteOptions"
          placeholder="Select a site"
        />

        <UiSelect
          v-model="selectedPeriod"
          :options="periodOptions"
          placeholder="Period"
        />

        <UiButton icon="download">
          Export
        </UiButton>
      </div>
    </header>

    <section
      class="metric-grid"
      aria-label="Key metrics"
    >
      <UiCard
        v-for="metric in metrics"
        :key="metric.id"
        class="metric-card"
      >
        <div class="metric-card__header">
          <span>{{ metric.label }}</span>

          <UiIcon
            :name="metric.icon"
            :size="20"
          />
        </div>

        <div class="metric-card__value">
          {{ metric.value }}
        </div>

        <div class="metric-card__footer">
          <UiBadge :variant="metric.variant">
            {{ metric.change }}
          </UiBadge>

          <span>{{ metric.comparison }}</span>
        </div>
      </UiCard>
    </section>

    <section class="dashboard-grid">
      <UiCard
        class="energy-card"
        title="Energy consumption"
        subtitle="Aggregated consumption for the selected period"
        :title-icon="{ name: 'activity', size: 20 }"
      >
        <div class="chart-summary">
          <div>
            <span class="chart-summary__label">
              Total consumption
            </span>

            <strong>{{ energyTotalLabel }}</strong>
          </div>

          <UiBadge variant="success">
            −8.4%
          </UiBadge>
        </div>

        <div class="energy-chart">
          <div
            v-for="line in 4"
            :key="line"
            class="energy-chart__grid-line"
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label="Energy consumption trend"
          >
            <defs>
              <linearGradient
                id="energy-area"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stop-color="var(--color-primary)"
                  stop-opacity="0.24"
                />
                <stop
                  offset="100%"
                  stop-color="var(--color-primary)"
                  stop-opacity="0"
                />
              </linearGradient>
            </defs>

            <polygon
              :points="`0,100 ${chartPoints} 100,100`"
              fill="url(#energy-area)"
            />

            <polyline
              :points="chartPoints"
              fill="none"
              stroke="var(--color-primary)"
              stroke-width="2"
              vector-effect="non-scaling-stroke"
            />
          </svg>
        </div>

        <div class="chart-labels">
          <span
            v-for="item in energySeries"
            :key="item.label"
          >
            {{ item.label }}
          </span>
        </div>
      </UiCard>

      <UiCard
        title="Device status"
        subtitle="Real-time distribution"
        :title-icon="{ name: 'server', size: 20 }"
      >
        <div class="status-overview">
          <div
            class="status-chart"
            role="img"
            aria-label="86 devices online, 9 warning, and 5 offline"
          >
            <div class="status-chart__content">
              <strong>100</strong>
              <span>devices</span>
            </div>
          </div>

          <ul class="status-list">
            <li
              v-for="status in statusBreakdown"
              :key="status.label"
            >
              <div>
                <span
                  class="status-list__dot"
                  :class="`status-list__dot--${status.status}`"
                />

                <span>{{ status.label }}</span>
              </div>

              <strong>{{ status.value }}</strong>
            </li>
          </ul>
        </div>
      </UiCard>
    </section>

    <section class="dashboard-grid dashboard-grid--secondary">
      <UiCard
        title="Recent alerts"
        subtitle="Events that require attention"
        :title-icon="{ name: 'bell', size: 20 }"
      >
        <div class="alert-list">
          <article
            v-for="alert in alerts"
            :key="alert.id"
            class="alert-item"
          >
            <div
              class="alert-item__indicator"
              :class="`alert-item__indicator--${alert.severity}`"
            />

            <div class="alert-item__content">
              <div class="alert-item__title">
                {{ alert.title }}
              </div>

              <div class="alert-item__meta">
                {{ alert.device }} · {{ alert.area }}
              </div>
            </div>

            <div class="alert-item__aside">
              <UiBadge :variant="badgeVariant(alert.status)">
                {{ alert.statusLabel }}
              </UiBadge>

              <time>{{ alert.time }}</time>
            </div>
          </article>
        </div>

        <UiButton
          variant="ghost"
          size="block"
        >
          View all alerts
        </UiButton>
      </UiCard>

      <UiCard
        title="Upcoming maintenance"
        subtitle="Scheduled activities"
        :title-icon="{ name: 'settings', size: 20 }"
      >
        <div class="maintenance">
          <div class="maintenance__date">
            <strong>21</strong>
            <span>OCT</span>
          </div>

          <div class="maintenance__content">
            <strong>Hydraulic pump inspection</strong>
            <span>Utilities · 09:00–11:30</span>
          </div>

          <UiBadge variant="info">
            Scheduled
          </UiBadge>
        </div>

        <div class="maintenance">
          <div class="maintenance__date">
            <strong>24</strong>
            <span>OCT</span>
          </div>

          <div class="maintenance__content">
            <strong>Gateway update</strong>
            <span>Warehouse · 18:30–19:00</span>
          </div>

          <UiBadge variant="neutral">
            To be confirmed
          </UiBadge>
        </div>
      </UiCard>
    </section>

    <UiCard
      title="Devices"
      subtitle="Status of the monitored infrastructure"
      :title-icon="{ name: 'cpu', size: 20 }"
    >
      <div class="table-toolbar">
        <span>
          {{ visibleDevices.length }} devices at the selected site
        </span>

        <UiButton
          variant="secondary"
          icon="filter"
        >
          Filters
        </UiButton>
      </div>

      <div
        class="device-table-wrapper"
        role="region"
        aria-label="Devices table, scroll horizontally to view all columns"
        tabindex="0"
      >
        <table class="device-table">
          <thead>
            <tr>
              <th>Device</th>
              <th>Type</th>
              <th>Area</th>
              <th>Status</th>
              <th>Last updated</th>
              <th>
                <span class="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="device in visibleDevices"
              :key="device.id"
            >
              <td>
                <div class="device-name">
                  <UiIcon
                    :name="device.icon"
                    :size="18"
                  />

                  <div>
                    <strong>{{ device.name }}</strong>
                    <span>{{ device.code }}</span>
                  </div>
                </div>
              </td>

              <td>{{ device.type }}</td>
              <td>{{ device.area }}</td>

              <td>
                <UiBadge :variant="badgeVariant(device.status)">
                  {{ device.statusLabel }}
                </UiBadge>
              </td>

              <td>{{ device.lastUpdate }}</td>

              <td>
                <UiButton
                  variant="ghost"
                  size="sm"
                  icon="moreHorizontal"
                  :aria-label="`Actions for ${device.name}`"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UiCard>
  </main>
</template>

<style scoped>
.dashboard {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
  padding-bottom: var(--space-8);
}

.dashboard > * {
  min-width: 0;
}

.dashboard__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-6);
}

.dashboard__eyebrow {
  margin-bottom: var(--space-1);
  color: var(--color-primary);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.dashboard__header h1 {
  color: var(--color-text);
  font-size: var(--text-2xl);
  font-weight: 750;
  letter-spacing: -0.03em;
}

.dashboard__header p {
  margin-top: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.dashboard__actions {
  display: flex;
  align-items: flex-end;
  gap: var(--space-3);
}

.dashboard__actions :deep(.ui-select) {
  min-width: 180px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
}

.metric-card :deep(.ui-card__header) {
  display: none;
}

.metric-card__header,
.metric-card__footer,
.chart-summary,
.table-toolbar,
.maintenance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.metric-card__header {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 600;
}

.metric-card__value {
  margin-block: var(--space-4) var(--space-3);
  color: var(--color-text);
  font-size: clamp(1.75rem, 3vw, 2.25rem);
  font-variant-numeric: tabular-nums;
  font-weight: 750;
  letter-spacing: -0.04em;
}

.metric-card__footer {
  justify-content: flex-start;
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
  gap: var(--space-4);
}

.dashboard-grid--secondary {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.chart-summary {
  margin-bottom: var(--space-5);
}

.chart-summary__label {
  display: block;
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.chart-summary strong {
  color: var(--color-text);
  font-size: var(--text-lg);
  font-variant-numeric: tabular-nums;
}

.energy-chart {
  position: relative;
  height: 220px;
  overflow: hidden;
}

.energy-chart svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.energy-chart__grid-line {
  height: 25%;
  border-top: 1px dashed var(--color-border);
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.status-overview {
  display: grid;
  place-items: center;
  gap: var(--space-6);
}

.status-chart {
  display: grid;
  width: 164px;
  aspect-ratio: 1;
  place-items: center;
  border-radius: 50%;
  background: conic-gradient(
    var(--color-success) 0 86%,
    var(--color-warning) 86% 95%,
    var(--color-error) 95% 100%
  );
}

.status-chart::before {
  width: 116px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--color-surface);
  content: "";
}

.status-chart__content {
  position: absolute;
  display: grid;
  text-align: center;
}

.status-chart__content strong {
  font-size: var(--text-xl);
  font-variant-numeric: tabular-nums;
}

.status-chart__content span {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.status-list {
  display: grid;
  width: 100%;
  gap: var(--space-3);
}

.status-list li,
.status-list li > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.status-list__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-list__dot--online {
  background: var(--color-success);
}

.status-list__dot--warning {
  background: var(--color-warning);
}

.status-list__dot--offline {
  background: var(--color-error);
}

.alert-list {
  display: grid;
  margin-bottom: var(--space-3);
}

.alert-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
  padding-block: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.alert-item__indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.alert-item__indicator--critical {
  background: var(--color-error);
}

.alert-item__indicator--warning {
  background: var(--color-warning);
}

.alert-item__indicator--info {
  background: var(--color-info);
}

.alert-item__content,
.alert-item__aside,
.maintenance__content,
.device-name > div {
  display: grid;
  gap: var(--space-1);
}

.alert-item__title,
.maintenance__content strong {
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 650;
}

.alert-item__meta,
.alert-item time,
.maintenance__content span,
.device-name span {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.alert-item__aside {
  justify-items: end;
}

.maintenance {
  justify-content: flex-start;
  padding-block: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.maintenance__date {
  display: grid;
  min-width: 52px;
  padding: var(--space-2);
  place-items: center;
  border-radius: var(--radius-md);
  background: var(--color-surface-offset);
}

.maintenance__date strong {
  font-size: var(--text-lg);
  line-height: 1;
}

.maintenance__date span {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.maintenance__content {
  flex: 1;
}

.table-toolbar {
  margin-bottom: var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.device-table-wrapper {
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  contain: paint;
}

.device-table-wrapper:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.device-table {
  min-width: 760px;
}

.device-table th,
.device-table td {
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  white-space: nowrap;
}

.device-table th {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-weight: 650;
}

.device-table td {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.device-name {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-text);
}

.device-name strong {
  color: var(--color-text);
  font-size: var(--text-sm);
}

@media (max-width: 1100px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-grid,
  .dashboard-grid--secondary {
    grid-template-columns: minmax(0, 1fr);
  }

  .dashboard__header {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 720px) {
  .dashboard__actions {
    align-items: stretch;
    flex-direction: column;
    width: 100%;
  }

  .dashboard__actions :deep(.ui-select),
  .dashboard__actions :deep(.ui-btn) {
    width: 100%;
  }

  .metric-grid {
    grid-template-columns: 1fr;
  }

  .alert-item {
    align-items: start;
  }

  .alert-item__aside {
    justify-items: start;
  }
}
</style>