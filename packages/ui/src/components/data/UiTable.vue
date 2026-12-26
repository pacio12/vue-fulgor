<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UiCheckbox from '../base/UiCheckbox.vue'
import UiIcon from '../base/UiIcon.vue'

export interface UiTableColumn {
  key: string
  label: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  width?: string
}

interface UiTableProps {
  columns: UiTableColumn[]
  rows: Record<string, unknown>[]
  rowKey?: string
  loading?: boolean
  selectable?: boolean
  emptyTitle?: string
  emptyText?: string
}

const props = withDefaults(defineProps<UiTableProps>(), {
  rowKey: 'id',
  loading: false,
  selectable: false,
  emptyTitle: 'No data available',
  emptyText: 'There are no items to display in this table.',
})

const selectedRows = defineModel<Array<string | number>>('selectedRows', {default: () => []});

const sortState = ref<{
  key: string | null
  direction: 'asc' | 'desc'
}>({
  key: null,
  direction: 'asc',
})

const allVisibleRowIds = computed(() =>
    props.rows
        .map(getRowId)
        .filter((value): value is string | number => value !== undefined)
)

const isAllSelected = computed(() => {
  if (!allVisibleRowIds.value.length) return false
  return allVisibleRowIds.value.every((id) => selectedRows.value.includes(id))
})

const isPartiallySelected = computed(() => {
  if (!allVisibleRowIds.value.length) return false
  return !isAllSelected.value && allVisibleRowIds.value.some((id) => selectedRows.value.includes(id))
})

const resolvedRowKey = computed(() => props.rowKey ?? 'id')

function getRowId(row: Record<string, unknown>): string | number | undefined {
  const value = row[resolvedRowKey.value]
  return typeof value === 'string' || typeof value === 'number' ? value : undefined
}

const sortedRows = computed(() => {
  if (!sortState.value.key) return props.rows

  const key = sortState.value.key
  const direction = sortState.value.direction

  return [...props.rows].sort((a, b) => {
    const aValue = a[key]
    const bValue = b[key]

    if (aValue == null) return 1
    if (bValue == null) return -1

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return direction === 'asc' ? aValue - bValue : bValue - aValue
    }

    const result = String(aValue).localeCompare(String(bValue), 'it', {
      numeric: true,
      sensitivity: 'base',
    })

    return direction === 'asc' ? result : -result
  })
})

function toggleSort(column: UiTableColumn) {
  if (!column.sortable) return

  if (sortState.value.key !== column.key) {
    sortState.value = {
      key: column.key,
      direction: 'asc',
    }
    return
  }

  if (sortState.value.direction === 'asc') {
    sortState.value.direction = 'desc'
    return
  }

  sortState.value = {
    key: null,
    direction: 'asc',
  }
}

function getAriaSort(column: UiTableColumn) {
  if (sortState.value.key !== column.key) return undefined
  return sortState.value.direction === 'asc' ? 'ascending' : 'descending'
}

function toggleRowSelection(rowId: string | number, checked: boolean) {
  if (checked) {
    if (!selectedRows.value.includes(rowId)) {
      selectedRows.value = [...selectedRows.value, rowId]
    }
    return
  }

  selectedRows.value = selectedRows.value.filter((id) => id !== rowId)
}

function toggleAllRows(checked: boolean) {
  selectedRows.value = checked ? [...allVisibleRowIds.value] : []
}

function isSelected(rowId: string | number) {
  return selectedRows.value.includes(rowId)
}

function isRowSelected(row: Record<string, unknown>) {
  const rowId = getRowId(row)
  return rowId !== undefined && isSelected(rowId)
}

function toggleRowSelectionForRow(row: Record<string, unknown>, checked: boolean) {
  const rowId = getRowId(row)
  if (rowId !== undefined) toggleRowSelection(rowId, checked)
}

watch(
    () => props.rows,
    () => {
      selectedRows.value = selectedRows.value.filter((id) => allVisibleRowIds.value.includes(id))
    }
)
</script>

<template>
  <div class="ui-table-wrap">
    <div class="ui-table-scroll">
      <table class="ui-table">
        <thead class="ui-table__head">
        <tr class="ui-table__row">
          <th v-if="selectable" class="ui-table__th ui-table__th--checkbox">
            <UiCheckbox
                :model-value="isAllSelected"
                :indeterminate="isPartiallySelected"
                aria-label="Select all rows"
                @update:modelValue="toggleAllRows"
            />
          </th>

          <th
              v-for="column in columns"
              :key="column.key"
              class="ui-table__th"
              :class="[
                `ui-table__th--${column.align ?? 'left'}`,
                { 'ui-table__th--sortable': column.sortable }
              ]"
              :style="{ width: column.width }"
              :aria-sort="getAriaSort(column)"
              scope="col"
          >
            <slot :name="`header-${column.key}`" :column="column">
              <button
                  v-if="column.sortable"
                  type="button"
                  class="ui-table__sort-button"
                  @click="toggleSort(column)"
              >
                <span>{{ column.label }}</span>
                <span class="ui-table__sort-icon" aria-hidden="true">
                    <UiIcon
                        v-if="sortState.key === column.key && sortState.direction === 'asc'"
                        name="arrowUp"
                        :size="14"
                    />
                    <UiIcon
                        v-else-if="sortState.key === column.key && sortState.direction === 'desc'"
                        name="arrowDown"
                        :size="14"
                    />
                    <UiIcon
                        v-else
                        name="arrowUpDown"
                        :size="14"
                    />
                  </span>
              </button>

              <span v-else>{{ column.label }}</span>
            </slot>
          </th>
        </tr>
        </thead>

        <tbody v-if="!loading && sortedRows.length" class="ui-table__body">
        <tr
            v-for="(row, rowIndex) in sortedRows"
            :key="getRowId(row) ?? rowIndex"
            class="ui-table__row"
        >
          <td v-if="selectable" class="ui-table__td ui-table__td--checkbox">
            <UiCheckbox
                :model-value="isRowSelected(row)"
                :disabled="getRowId(row) === undefined"
                :aria-label="`Select row ${getRowId(row) ?? rowIndex + 1}`"
                @update:modelValue="(checked) => toggleRowSelectionForRow(row, checked)"
            />
          </td>

          <td
              v-for="column in columns"
              :key="column.key"
              class="ui-table__td"
              :class="`ui-table__td--${column.align ?? 'left'}`"
          >
            <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="row[column.key]"
                :column="column"
            >
              {{ row[column.key] }}
            </slot>
          </td>
        </tr>
        </tbody>
      </table>

      <div v-if="loading" class="ui-table__state ui-table__state--loading">
        <div class="ui-table__loading">
          <div class="ui-table__skeleton-row" v-for="i in 5" :key="i">
            <span class="ui-table__skeleton-cell" v-for="j in columns.length" :key="j" />
          </div>
        </div>
      </div>

      <div v-else-if="!sortedRows.length" class="ui-table__state ui-table__state--empty">
        <slot name="empty">
          <div class="ui-table__empty">
            <UiIcon name="tableProperties" :size="24" />
            <p class="ui-table__empty-title">{{ emptyTitle }}</p>
            <p class="ui-table__empty-text">{{ emptyText }}</p>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-table-wrap {
    font-family: var(--vf-font-sans);
    width: 100%;
    min-width: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
    overflow: hidden;
  }

  .ui-table-scroll {
    width: 100%;
    overflow: auto;
  }

  .ui-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    min-width: 720px;
  }

  .ui-table__head {
    position: sticky;
    top: 0;
    z-index: 1;
  }

  .ui-table__row {
    background: transparent;
  }

  .ui-table__th,
  .ui-table__td {
    padding: 0.875rem 1rem;
    border-bottom: 1px solid var(--color-border);
    vertical-align: middle;
  }

  .ui-table__th {
    position: sticky;
    top: 0;
    background: var(--color-fg);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text-muted);
    text-align: left;
    white-space: nowrap;
  }

  .ui-table__td {
    font-size: var(--text-sm);
    color: var(--color-text);
    background: var(--color-surface);
  }

  .ui-table__body .ui-table__row:last-child .ui-table__td {
    border-bottom: none;
  }

  .ui-table__th--left,
  .ui-table__td--left {
    text-align: left;
  }

  .ui-table__th--center,
  .ui-table__td--center {
    text-align: center;
  }

  .ui-table__th--right,
  .ui-table__td--right {
    text-align: right;
  }

  .ui-table__th--checkbox,
  .ui-table__td--checkbox {
    width: 3.5rem;
  }

  .ui-table__sort-button {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    width: 100%;
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    padding: 0;
    text-align: inherit;
  }

  .ui-table__sort-icon {
    display: inline-flex;
    align-items: center;
    color: var(--color-text-muted);
  }

  .ui-table__body .ui-table__row:hover .ui-table__td {
    background: color-mix(in oklch, var(--color-primary) 3%, var(--color-surface));
  }

  .ui-table__state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 240px;
    padding: 1.5rem;
  }

  .ui-table__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    text-align: center;
    color: var(--color-text-muted);
  }

  .ui-table__empty-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .ui-table__empty-text {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    max-width: 32ch;
  }

  .ui-table__loading {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
  }

  .ui-table__skeleton-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem;
  }

  .ui-table__skeleton-cell {
    display: block;
    height: 1rem;
    border-radius: var(--radius-sm);
    background: linear-gradient(
        90deg,
        var(--color-surface-offset) 25%,
        var(--color-surface-offset-2) 50%,
        var(--color-surface-offset) 75%
    );
    background-size: 200% 100%;
    animation: ui-table-shimmer 1.4s linear infinite;
  }

  @keyframes ui-table-shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
}
</style>