<script setup lang="ts" generic="TData extends Record<string, unknown>">
import { computed, ref } from 'vue'
import {
  FlexRender,
  type Header,
} from '@tanstack/vue-table'

import type { BaseTableProps, BaseTableMeta } from './base-table.types'
import UiCheckbox from '../base/UiCheckbox.vue'
import UiIcon from '../base/UiIcon.vue'
import UiColumnFilterPopover from './UiColumnFilterPopover.vue'

const props = withDefaults(defineProps<BaseTableProps<TData>>(), {
  loading: false,
  selectable: false,
  emptyTitle: 'No data available',
  emptyText: 'There are no items to display in this table.',
  stickyHeader: true,
  selectPageOnly: true,
})

const headerGroups = computed(() => props.table.getHeaderGroups())
const rows = computed(() => props.table.getRowModel().rows)
const visibleLeafColumns = computed(() => props.table.getVisibleLeafColumns())

const colSpan = computed(() => {
  return visibleLeafColumns.value.length + (props.selectable ? 1 : 0)
})

const isAllSelected = computed(() => {
  return props.selectPageOnly
    ? props.table.getIsAllPageRowsSelected()
    : props.table.getIsAllRowsSelected()
})

const isSomeSelected = computed(() => {
  return props.selectPageOnly
    ? props.table.getIsSomePageRowsSelected()
    : props.table.getIsSomeRowsSelected()
})

function toggleAllRows(value: boolean) {
  if (props.selectPageOnly) {
    props.table.toggleAllPageRowsSelected(value)
    return
  }
  props.table.toggleAllRowsSelected(value)
}

function getAriaSort(header: Header<TData, unknown>) {
  const sorted = header.column.getIsSorted?.()
  if (!sorted) return undefined
  if (sorted === 'asc') return 'ascending'
  if (sorted === 'desc') return 'descending'
  return undefined
}

function getAlignClass(align?: BaseTableMeta['align']) {
  return `ui-base-table__cell--${align ?? 'left'}`
}

function getColumnMeta(meta: unknown): BaseTableMeta {
  if (!meta || typeof meta !== 'object') return {}
  return meta as BaseTableMeta
}

// --- Filter popover state ---
const activeFilterColumnId = ref<string | null>(null)
const activeFilterAnchor = ref<HTMLElement | null>(null)

function openFilter(header: Header<TData, unknown>, event: MouseEvent) {
  event.stopPropagation()
  if (activeFilterColumnId.value === header.column.id) {
    closeFilter()
    return
  }
  activeFilterColumnId.value = header.column.id
  activeFilterAnchor.value = (event.currentTarget as HTMLElement)
    .closest('th') as HTMLElement
}

function closeFilter() {
  activeFilterColumnId.value = null
  activeFilterAnchor.value = null
}

function getColumnFilterValue(columnId: string): string {
  const val = props.table.getColumn(columnId)?.getFilterValue()
  return val == null ? '' : String(val)
}

function setColumnFilterValue(columnId: string, value: string) {
  props.table.getColumn(columnId)?.setFilterValue(value === '' ? undefined : value)
}

function hasActiveFilter(columnId: string): boolean {
  const val = getColumnFilterValue(columnId)
  return val !== ''
}
</script>

<template>
  <div class="ui-base-table-wrap">
    <div class="ui-base-table-scroll">
      <table class="ui-base-table">
        <thead
          class="ui-base-table__head"
          :class="{ 'ui-base-table__head--sticky': stickyHeader }"
        >
          <tr
            v-for="headerGroup in headerGroups"
            :key="headerGroup.id"
            class="ui-base-table__row"
          >
            <th
              v-if="selectable && headerGroup.depth === 0"
              class="ui-base-table__th ui-base-table__th--checkbox"
              :rowspan="headerGroups.length"
              scope="col"
            >
              <UiCheckbox
                :model-value="isAllSelected"
                :indeterminate="isSomeSelected && !isAllSelected"
                aria-label="Select all rows"
                @update:modelValue="toggleAllRows"
              />
            </th>

            <th
              v-for="header in headerGroup.headers"
              :key="header.id"
              class="ui-base-table__th"
              :class="[
                getAlignClass(getColumnMeta(header.column.columnDef.meta).align),
                { 'ui-base-table__th--sticky': stickyHeader },
                { 'ui-base-table__th--filtered': hasActiveFilter(header.column.id) },
              ]"
              :style="{
                width: header.getSize?.()
                  ? `${header.getSize()}px`
                  : getColumnMeta(header.column.columnDef.meta).width
              }"
              :colspan="header.colSpan"
              :aria-sort="getAriaSort(header)"
              scope="col"
            >
              <template v-if="!header.isPlaceholder">
                <div class="ui-base-table__th-inner">
                  <!-- Sort button -->
                  <button
                    v-if="header.column.getCanSort?.()"
                    type="button"
                    class="ui-base-table__sort-button"
                    @click="header.column.toggleSorting?.(header.column.getIsSorted?.() === 'asc')"
                  >
                    <span class="ui-base-table__sort-label">
                      <FlexRender
                        :render="header.column.columnDef.header"
                        :props="header.getContext()"
                      />
                    </span>
                    <span class="ui-base-table__sort-icon" aria-hidden="true">
                      <UiIcon v-if="header.column.getIsSorted?.() === 'asc'" name="arrowUp" :size="13" />
                      <UiIcon v-else-if="header.column.getIsSorted?.() === 'desc'" name="arrowDown" :size="13" />
                      <UiIcon v-else name="arrowUpDown" :size="13" />
                    </span>
                  </button>

                  <!-- Non-sortable header -->
                  <div
                    v-else
                    class="ui-base-table__header-content"
                    :class="{ 'ui-base-table__header-content--filterable': getColumnMeta(header.column.columnDef.meta).filterable }"
                    @click="getColumnMeta(header.column.columnDef.meta).filterable ? openFilter(header, $event) : undefined"
                  >
                    <FlexRender
                      :render="header.column.columnDef.header"
                      :props="header.getContext()"
                    />
                  </div>

                  <!-- Filter button -->
                  <button
                    v-if="getColumnMeta(header.column.columnDef.meta).filterable"
                    type="button"
                    class="ui-base-table__filter-btn"
                    :class="{ 'ui-base-table__filter-btn--active': hasActiveFilter(header.column.id) || activeFilterColumnId === header.column.id }"
                    :aria-label="`Filter ${String(header.column.columnDef.header)}`"
                    @click="openFilter(header, $event)"
                  >
                    <UiIcon name="listFilter" :size="13" />
                  </button>
                </div>

                <!-- Filter popover -->
                <UiColumnFilterPopover
                  v-if="activeFilterColumnId === header.column.id"
                  :column-id="header.column.id"
                  :filter-type="getColumnMeta(header.column.columnDef.meta).filterType ?? 'text'"
                  :filter-options="getColumnMeta(header.column.columnDef.meta).filterOptions ?? []"
                  :model-value="getColumnFilterValue(header.column.id)"
                  :anchor-el="activeFilterAnchor"
                  @update:modelValue="(v) => setColumnFilterValue(header.column.id, v)"
                  @close="closeFilter"
                />
              </template>
            </th>
          </tr>
        </thead>

        <tbody v-if="!loading && rows.length" class="ui-base-table__body">
          <tr
            v-for="row in rows"
            :key="row.id"
            class="ui-base-table__row ui-base-table__body-row"
            :class="{ 'ui-base-table__body-row--selected': row.getIsSelected?.() }"
          >
            <td v-if="selectable" class="ui-base-table__td ui-base-table__td--checkbox">
              <UiCheckbox
                :model-value="row.getIsSelected?.()"
                :indeterminate="row.getIsSomeSelected?.() && !row.getIsSelected?.()"
                :aria-label="`Select row ${row.index + 1}`"
                @update:modelValue="(value) => row.toggleSelected?.(value)"
              />
            </td>
            <td
              v-for="cell in row.getVisibleCells()"
              :key="cell.id"
              class="ui-base-table__td"
              :class="getAlignClass(getColumnMeta(cell.column.columnDef.meta).align)"
            >
              <FlexRender
                :render="cell.column.columnDef.cell"
                :props="cell.getContext()"
              />
            </td>
          </tr>
        </tbody>

        <tbody v-else-if="loading" class="ui-base-table__body">
          <tr v-for="i in 6" :key="`skeleton-${i}`" class="ui-base-table__row">
            <td v-for="j in colSpan" :key="`skeleton-${i}-${j}`" class="ui-base-table__td">
              <span class="ui-base-table__skeleton" />
            </td>
          </tr>
        </tbody>

        <tbody v-else class="ui-base-table__body">
          <tr class="ui-base-table__row">
            <td class="ui-base-table__empty-cell" :colspan="colSpan">
              <div class="ui-base-table__empty">
                <UiIcon name="tableProperties" :size="24" />
                <p class="ui-base-table__empty-title">{{ emptyTitle }}</p>
                <p class="ui-base-table__empty-text">{{ emptyText }}</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-base-table-wrap {
    font-family: var(--vf-font-sans);
    width: 100%;
    min-width: 0;
    background: var(--color-surface);
    overflow: hidden;
  }

  .ui-base-table-scroll {
    width: 100%;
    overflow: auto;
  }

  .ui-base-table {
    width: 100%;
    min-width: 720px;
    border-collapse: separate;
    border-spacing: 0;
  }

  .ui-base-table__head--sticky .ui-base-table__th {
    position: sticky;
    top: 0;
    z-index: 2;
  }

  .ui-base-table__row { background: transparent; }

  .ui-base-table__th,
  .ui-base-table__td {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--color-border);
    vertical-align: middle;
  }

  .ui-base-table__th {
    background: var(--color-surface-offset);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
    text-align: left;
    white-space: nowrap;
  }

  .ui-base-table__th--filtered {
    background: var(--color-primary-light);
    color: var(--color-primary);
  }

  .ui-base-table__td {
    font-size: var(--text-sm);
    color: var(--color-text);
    background: var(--color-surface);
  }

  .ui-base-table__body .ui-base-table__row:last-child .ui-base-table__td {
    border-bottom: none;
  }

  .ui-base-table__th--checkbox,
  .ui-base-table__td--checkbox {
    width: 3.5rem;
  }

  .ui-base-table__cell--left   { text-align: left; }
  .ui-base-table__cell--center { text-align: center; }
  .ui-base-table__cell--right  { text-align: right; }

  .ui-base-table__th-inner {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    width: 100%;
  }

  .ui-base-table__sort-button {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    flex: 1;
    min-width: 0;
    padding: 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    text-align: inherit;
    cursor: pointer;
  }

  .ui-base-table__sort-label,
  .ui-base-table__header-content {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    flex: 1;
  }

  .ui-base-table__header-content--filterable {
    cursor: pointer;
  }
  .ui-base-table__header-content--filterable:hover {
    color: var(--color-text);
  }

  .ui-base-table__sort-icon {
    display: inline-flex;
    align-items: center;
    color: var(--color-text-muted);
    flex-shrink: 0;
  }

  /* Filter button */
  .ui-base-table__filter-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    border-radius: var(--radius-sm);
    border: none;
    background: transparent;
    color: var(--color-text-muted);
    cursor: pointer;
    opacity: 0;
    transition: opacity var(--transition-ui), background-color var(--transition-ui), color var(--transition-ui);
  }

  .ui-base-table__th:hover .ui-base-table__filter-btn {
    opacity: 1;
  }

  .ui-base-table__filter-btn--active {
    opacity: 1 !important;
    color: var(--color-primary);
    background: color-mix(in oklch, var(--color-primary) 12%, transparent);
  }

  .ui-base-table__filter-btn:hover {
    background: var(--color-surface-offset-2);
    color: var(--color-text);
  }

  .ui-base-table__body-row:hover .ui-base-table__td {
    background: color-mix(in oklch, var(--color-primary) 3%, var(--color-surface));
  }

  .ui-base-table__body-row--selected .ui-base-table__td {
    background: color-mix(in oklch, var(--color-primary) 7%, var(--color-surface));
  }

  .ui-base-table__empty-cell {
    padding: 2rem 1rem;
    border-bottom: none;
  }

  .ui-base-table__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    text-align: center;
    color: var(--color-text-muted);
  }

  .ui-base-table__empty-title {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
  }

  .ui-base-table__empty-text {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    max-width: 32ch;
  }

  .ui-base-table__skeleton {
    display: block;
    width: 100%;
    height: 1rem;
    border-radius: var(--radius-sm);
    background: linear-gradient(
      90deg,
      var(--color-surface-offset) 25%,
      var(--color-surface-offset-2) 50%,
      var(--color-surface-offset) 75%
    );
    background-size: 200% 100%;
    animation: ui-base-table-shimmer 1.4s linear infinite;
  }

  @keyframes ui-base-table-shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
}
</style>