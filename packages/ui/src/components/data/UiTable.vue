<script setup lang="ts" generic="TRow extends object">
import { computed, ref, watch } from 'vue'
import UiCheckbox from '../base/UiCheckbox.vue'
import UiIcon from '../base/UiIcon.vue'
import { getTableMinWidth } from './minWidth'

export interface UiTableColumn {
  key: string
  label: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  width?: string
}

export interface UiTableProps<TRow extends object> {
  columns: UiTableColumn[]
  rows: TRow[]
  rowKey?: string
  loading?: boolean
  selectable?: boolean
  emptyTitle?: string
  emptyText?: string
  /** Height after which the table scrolls below its header, such as `24rem`. */
  maxHeight?: string
  selectAllLabel?: string
  selectRowLabel?: (row: number) => string
}

const props = withDefaults(defineProps<UiTableProps<TRow>>(), {
  rowKey: 'id',
  emptyTitle: 'No data available',
  emptyText: 'There are no items to display in this table.',
  selectAllLabel: 'Select all rows',
  selectRowLabel: (row: number) => `Select row ${row}`,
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

const colSpan = computed(() => props.columns.length + (props.selectable ? 1 : 0))

const minWidth = computed(() => getTableMinWidth(props.columns.map((column) => column.width), props.selectable))

const resolvedRowKey = computed(() => props.rowKey ?? 'id')

function getValue(row: TRow, key: string) {
  return (row as Record<string, unknown>)[key]
}

function getRowId(row: TRow): string | number | undefined {
  const value = getValue(row, resolvedRowKey.value)
  return typeof value === 'string' || typeof value === 'number' ? value : undefined
}

const sortedRows = computed(() => {
  if (!sortState.value.key) return props.rows

  const key = sortState.value.key
  const direction = sortState.value.direction

  return [...props.rows].sort((a, b) => {
    const aValue = getValue(a, key)
    const bValue = getValue(b, key)

    if (aValue == null) return 1
    if (bValue == null) return -1

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return direction === 'asc' ? aValue - bValue : bValue - aValue
    }

    const result = String(aValue).localeCompare(String(bValue), undefined, {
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
  if (!column.sortable) return undefined
  if (sortState.value.key !== column.key) return 'none'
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

function isRowSelected(row: TRow) {
  const rowId = getRowId(row)
  return rowId !== undefined && isSelected(rowId)
}

function toggleRowSelectionForRow(row: TRow, checked: boolean) {
  const rowId = getRowId(row)
  if (rowId !== undefined) toggleRowSelection(rowId, checked)
}

watch(
    () => props.rows,
    () => {
      const remaining = selectedRows.value.filter((id) => allVisibleRowIds.value.includes(id))
      // A new array with the same rows would make the parent render again, without end.
      if (remaining.length !== selectedRows.value.length) selectedRows.value = remaining
    }
)
</script>

<template>
  <div class="ui-table-scroll ui-table-frame" :style="{ maxHeight }">
    <!-- Narrower than this it scrolls. -->
    <table class="ui-table" :style="{ minWidth }">
      <thead :class="{ 'ui-table__head--sticky': maxHeight }">
        <tr>
          <th v-if="selectable" class="ui-table__th ui-table__cell--checkbox" scope="col">
            <UiCheckbox
              :model-value="isAllSelected"
              :indeterminate="isPartiallySelected"
              :aria-label="selectAllLabel"
              @update:model-value="toggleAllRows"
            />
          </th>

          <th
            v-for="column in columns"
            :key="column.key"
            class="ui-table__th"
            :class="`ui-table__cell--${column.align ?? 'left'}`"
            :style="{ width: column.width }"
            :aria-sort="getAriaSort(column)"
            scope="col"
          >
            <slot :name="`header-${column.key}`" :column="column">
              <div class="ui-table__header">
                <button
                  v-if="column.sortable"
                  type="button"
                  class="ui-table__sort"
                  :data-sorted="sortState.key === column.key || undefined"
                  @click="toggleSort(column)"
                >
                  {{ column.label }}
                  <UiIcon
                    :name="
                      sortState.key !== column.key
                        ? 'arrowUpDown'
                        : sortState.direction === 'asc'
                          ? 'arrowUp'
                          : 'arrowDown'
                    "
                    :size="14"
                  />
                </button>
                <template v-else>{{ column.label }}</template>
              </div>
            </slot>
          </th>
        </tr>
      </thead>

      <tbody v-if="loading" aria-busy="true">
        <tr v-for="row in 5" :key="row">
          <td v-for="cell in colSpan" :key="cell" class="ui-table__td">
            <span class="ui-table__skeleton" />
          </td>
        </tr>
      </tbody>

      <tbody v-else-if="sortedRows.length">
        <tr
          v-for="(row, rowIndex) in sortedRows"
          :key="getRowId(row) ?? rowIndex"
          class="ui-table__row"
          :class="{ 'ui-table__row--selected': selectable && isRowSelected(row) }"
        >
          <td v-if="selectable" class="ui-table__td ui-table__cell--checkbox">
            <UiCheckbox
              :model-value="isRowSelected(row)"
              :disabled="getRowId(row) === undefined"
              :aria-label="selectRowLabel(rowIndex + 1)"
              @update:model-value="toggleRowSelectionForRow(row, $event)"
            />
          </td>

          <td
            v-for="column in columns"
            :key="column.key"
            class="ui-table__td"
            :class="`ui-table__cell--${column.align ?? 'left'}`"
          >
            <slot :name="`cell-${column.key}`" :row="row" :value="getValue(row, column.key)" :column="column">
              {{ getValue(row, column.key) }}
            </slot>
          </td>
        </tr>
      </tbody>

      <tbody v-else>
        <tr>
          <td :colspan="colSpan">
            <slot name="empty">
              <div class="ui-table__empty">
                <UiIcon name="tableProperties" :size="24" />
                <p class="ui-table__empty-title">{{ emptyTitle }}</p>
                <p>{{ emptyText }}</p>
              </div>
            </slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
@layer components {
  .ui-table-frame {
    border: 1px solid var(--vf-color-border);
    border-radius: var(--vf-radius-lg);
  }
}
</style>
