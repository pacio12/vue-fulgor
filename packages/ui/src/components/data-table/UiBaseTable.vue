<script setup lang="ts" generic="TData extends object">
import { computed, ref } from 'vue'
import { FlexRender, type Column, type Header } from '@tanstack/vue-table'
import UiCheckbox from '../base/UiCheckbox.vue'
import UiIcon from '../base/UiIcon.vue'
import { getTableMinWidth } from '../data/minWidth'
import { defaultLabels, type BaseTableProps } from './types'
import UiColumnFilterPopover from './UiColumnFilterPopover.vue'

const props = withDefaults(defineProps<BaseTableProps<TData>>(), {
  emptyTitle: 'No data available',
  emptyText: 'There are no items to display in this table.',
  stickyHeader: true,
  selectPageOnly: true,
})

const texts = computed(() => ({ ...defaultLabels, ...props.labels }))

const headerGroups = computed(() => props.table.getHeaderGroups())
const rows = computed(() => props.table.getRowModel().rows)
const colSpan = computed(
  () => props.table.getVisibleLeafColumns().length + (props.selectable ? 1 : 0),
)

const isAllSelected = computed(() =>
  props.selectPageOnly
    ? props.table.getIsAllPageRowsSelected()
    : props.table.getIsAllRowsSelected(),
)
const isSomeSelected = computed(() =>
  props.selectPageOnly
    ? props.table.getIsSomePageRowsSelected()
    : props.table.getIsSomeRowsSelected(),
)

function toggleAllRows(value: boolean) {
  if (props.selectPageOnly) props.table.toggleAllPageRowsSelected(value)
  else props.table.toggleAllRowsSelected(value)
}

function getAriaSort(header: Header<TData, unknown>) {
  if (header.isPlaceholder || !header.column.getCanSort()) return undefined
  const sorted = header.column.getIsSorted()
  if (!sorted) return 'none'
  return sorted === 'asc' ? 'ascending' : 'descending'
}

function getAlignClass(column: Column<TData, unknown>) {
  return `ui-table__cell--${column.columnDef.meta?.align ?? 'left'}`
}

function getWidth(column: Column<TData, unknown>) {
  const { meta, size } = column.columnDef
  return meta?.width ?? (size === undefined ? undefined : `${size}px`)
}

const minWidth = computed(() =>
  getTableMinWidth(props.table.getVisibleLeafColumns().map(getWidth), props.selectable),
)

function getColumnName({ columnDef, id }: Column<TData, unknown>) {
  return typeof columnDef.header === 'string' ? columnDef.header : id
}

// ── Column filters ────────────────────────────────────────────────────
const openFilterId = ref<string | null>(null)
const filterAnchor = ref<HTMLElement | null>(null)

function toggleFilter(column: Column<TData, unknown>, event: MouseEvent) {
  openFilterId.value = openFilterId.value === column.id ? null : column.id
  filterAnchor.value = event.currentTarget as HTMLElement
}

function getFilterValue(column: Column<TData, unknown>) {
  return String(column.getFilterValue() ?? '')
}
</script>

<template>
  <div class="ui-table-scroll" :style="{ maxHeight }">
    <!-- Narrower than this it scrolls. -->
    <table class="ui-table" :style="{ minWidth }">
      <thead :class="{ 'ui-table__head--sticky': stickyHeader && maxHeight }">
        <tr v-for="headerGroup in headerGroups" :key="headerGroup.id">
          <th
            v-if="selectable && headerGroup.depth === 0"
            class="ui-table__th ui-table__cell--checkbox"
            :rowspan="headerGroups.length"
            scope="col"
          >
            <UiCheckbox
              :model-value="isAllSelected"
              :indeterminate="isSomeSelected && !isAllSelected"
              :aria-label="texts.selectAll"
              @update:model-value="toggleAllRows"
            />
          </th>

          <th
            v-for="header in headerGroup.headers"
            :key="header.id"
            class="ui-table__th"
            :class="getAlignClass(header.column)"
            :style="{ width: getWidth(header.column) }"
            :colspan="header.colSpan"
            :aria-sort="getAriaSort(header)"
            scope="col"
          >
            <div v-if="!header.isPlaceholder" class="ui-table__header">
              <button
                v-if="header.column.getCanSort()"
                type="button"
                class="ui-table__sort"
                :data-sorted="header.column.getIsSorted() || undefined"
                @click="header.column.toggleSorting(header.column.getIsSorted() === 'asc')"
              >
                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                <UiIcon
                  :name="
                    header.column.getIsSorted() === 'asc'
                      ? 'arrowUp'
                      : header.column.getIsSorted() === 'desc'
                        ? 'arrowDown'
                        : 'arrowUpDown'
                  "
                  :size="14"
                />
              </button>
              <FlexRender
                v-else
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />

              <button
                v-if="header.column.columnDef.meta?.filterable"
                type="button"
                class="ui-table__filter"
                :data-active="getFilterValue(header.column) ? '' : undefined"
                :aria-label="texts.filter(getColumnName(header.column))"
                :aria-pressed="!!getFilterValue(header.column)"
                aria-haspopup="dialog"
                :aria-expanded="openFilterId === header.column.id"
                @click="toggleFilter(header.column, $event)"
              >
                <UiIcon name="listFilter" :size="14" />
              </button>

              <UiColumnFilterPopover
                v-if="openFilterId === header.column.id"
                :title="texts.filter(getColumnName(header.column))"
                :type="header.column.columnDef.meta?.filterType"
                :options="header.column.columnDef.meta?.filterOptions"
                :model-value="getFilterValue(header.column)"
                :anchor="filterAnchor"
                :labels="texts"
                @update:model-value="header.column.setFilterValue($event || undefined)"
                @close="openFilterId = null"
              />
            </div>
          </th>
        </tr>
      </thead>

      <tbody v-if="loading" aria-busy="true">
        <tr v-for="row in 6" :key="row">
          <td v-for="cell in colSpan" :key="cell" class="ui-table__td">
            <span class="ui-table__skeleton" />
          </td>
        </tr>
      </tbody>

      <tbody v-else-if="rows.length">
        <tr
          v-for="(row, index) in rows"
          :key="row.id"
          class="ui-table__row"
          :class="{ 'ui-table__row--selected': selectable && row.getIsSelected() }"
        >
          <td v-if="selectable" class="ui-table__td ui-table__cell--checkbox">
            <UiCheckbox
              :model-value="row.getIsSelected()"
              :indeterminate="row.getIsSomeSelected()"
              :disabled="!row.getCanSelect()"
              :aria-label="texts.selectRow(index + 1)"
              @update:model-value="row.toggleSelected($event)"
            />
          </td>
          <td
            v-for="cell in row.getVisibleCells()"
            :key="cell.id"
            class="ui-table__td"
            :class="getAlignClass(cell.column)"
          >
            <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
          </td>
        </tr>
      </tbody>

      <tbody v-else>
        <tr>
          <td :colspan="colSpan">
            <div class="ui-table__empty">
              <UiIcon name="tableProperties" :size="24" />
              <p class="ui-table__empty-title">{{ emptyTitle }}</p>
              <p>{{ emptyText }}</p>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
