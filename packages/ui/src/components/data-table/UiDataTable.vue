<script setup lang="ts" generic="TData extends object">
import { computed, ref, watch } from 'vue'
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useVueTable,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/vue-table'

import UiBaseTable from './UiBaseTable.vue'
import TablePagination from './UiTablePagination.vue'
import TableToolbar from './UiTableToolbar.vue'
import { withColumnFilters } from './columnFilters'
import { defaultLabels, type DataTableProps } from './types'

const props = withDefaults(defineProps<DataTableProps<TData>>(), {
  pageSizeOptions: () => [10, 25, 50, 100],
  initialPageSize: 10,
  emptyTitle: 'No data available',
  emptyText: 'There are no items to display in this table.',
  search: '',
  sorting: () => [],
  stickyHeader: true,
  selectPageOnly: true,
})

const emit = defineEmits<{
  (e: 'update:search', value: string): void
  (e: 'update:sorting', value: SortingState): void
  (e: 'update:pagination', value: PaginationState): void
  (e: 'update:selection', rows: TData[]): void
  (e: 'update:filter', filterState: ColumnFiltersState): void
  (e: 'refresh'): void
}>()

const texts = computed(() => ({ ...defaultLabels, ...props.labels }))

const localSearch = ref(props.search ?? '')
const localSorting = ref<SortingState>(props.sorting ?? [])
const localPagination = ref<PaginationState>(
  props.pagination ?? {
    pageIndex: 0,
    pageSize: props.initialPageSize,
  }
)
const rowSelection = ref<RowSelectionState>({})
const columnsFilter = ref<ColumnFiltersState>([])

watch(
  () => props.search,
  (value) => {
    localSearch.value = value ?? ''
  }
)

watch(
  () => props.sorting,
  (value) => {
    localSorting.value = value ?? []
  },
  { deep: true }
)

watch(
  // Compare the values: an equal object from a re-render must not undo a page correction.
  [() => props.pagination?.pageIndex, () => props.pagination?.pageSize],
  () => {
    if (!props.pagination) return
    localPagination.value = { ...props.pagination }
  }
)

// Read once: the table keeps the ids of its rows until the data changes.
const rowKey = props.rowKey ?? 'id'

function getRowId(row: TData, index: number): string {
  const value = typeof rowKey === 'function' ? rowKey(row) : (row as Record<string, unknown>)[rowKey]
  // The selection is a plain object keyed by id. The prefixes keep ids from matching
  // its built-in members, such as "constructor", and positions from matching ids.
  return value === undefined || value === null ? `index:${index}` : `key:${String(value)}`
}

// TanStack Table only notices a new array: the copy also follows `push` and `splice`.
const rows = computed(() => [...props.data])
const columns = computed(() => withColumnFilters(props.columns))

const table = useVueTable<TData>({
  getRowId: (row, index) => getRowId(row, index),

  get data() {
    return rows.value
  },
  get columns() {
    return columns.value
  },

  // By default every column is 150px wide: leave the unset ones to the browser.
  defaultColumn: { size: undefined },

  // By default a column is searched only if it has a value in the first row.
  getColumnCanGlobalFilter: () => true,

  // Getters keep the options reactive.
  get rowCount() {
    return props.manual ? props.rowCount : undefined
  },
  get pageCount() {
    return props.manual ? props.pageCount : undefined
  },
  get enableRowSelection() {
    return props.selectable
  },
  get manualPagination() {
    return props.manual
  },
  get manualSorting() {
    return props.manual
  },
  get manualFiltering() {
    return props.manual
  },

  state: {
    get globalFilter() {
      return localSearch.value
    },
    get sorting() {
      return localSorting.value
    },
    get pagination() {
      return localPagination.value
    },
    get rowSelection() {
      return rowSelection.value
    },
    get columnFilters() {
      return columnsFilter.value
    }
  },

  onGlobalFilterChange: (updater) => {
    const nextValue =
      typeof updater === 'function' ? updater(localSearch.value) : updater

    localSearch.value = nextValue ?? ''

    const nextPagination = {
      ...localPagination.value,
      pageIndex: 0,
    }

    localPagination.value = nextPagination

    emit('update:search', localSearch.value)
    emit('update:pagination', nextPagination)
  },

  onColumnFiltersChange: (updater) => {
    const nextValue =
      typeof updater === 'function' ? updater(columnsFilter.value) : updater

    columnsFilter.value = nextValue

    const nextPagination = {
      ...localPagination.value,
      pageIndex: 0,
    }

    localPagination.value = nextPagination

    emit('update:filter', nextValue)
    emit('update:pagination', nextPagination)
  },

  onSortingChange: (updater) => {
    const nextValue =
      typeof updater === 'function' ? updater(localSorting.value) : updater

    localSorting.value = nextValue

    const nextPagination = {
      ...localPagination.value,
      pageIndex: 0,
    }

    localPagination.value = nextPagination

    emit('update:sorting', nextValue)
    emit('update:pagination', nextPagination)
  },

  onPaginationChange: (updater) => {
    const nextValue =
      typeof updater === 'function' ? updater(localPagination.value) : updater

    localPagination.value = nextValue
    emit('update:pagination', nextValue)
  },

  onRowSelectionChange: (updater) => {
    rowSelection.value =
      typeof updater === 'function' ? updater(rowSelection.value) : updater

    emitSelection()
  },

  autoResetPageIndex: false,

  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
})

function emitSelection() {
  emit(
    'update:selection',
    table.getSelectedRowModel().rows.map((row) => row.original)
  )
}

// Records that leave the data leave the selection too, so bulk actions never
// reach rows the user cannot see. Data may be empty while loading: wait for it.
watch(
  () => [rows.value, props.loading] as const,
  ([data, loading]) => {
    if (loading) return

    const ids = new Set(data.map(getRowId))
    const selected = Object.entries(rowSelection.value)
    const remaining = selected.filter(([id]) => ids.has(id))
    if (remaining.length === selected.length) return

    rowSelection.value = Object.fromEntries(remaining)
    emitSelection()
  }
)

watch(
  () => props.selectable,
  (selectable) => {
    if (selectable || !Object.keys(rowSelection.value).length) return
    rowSelection.value = {}
    emitSelection()
  }
)

const selectedCount = computed(() => table.getSelectedRowModel().rows.length)

const hasActiveFilters = computed(() => {
  return localSearch.value.trim().length > 0 || localSorting.value.length > 0 || columnsFilter.value.length > 0
})

/** Undefined in manual mode when the parent does not provide it. */
const totalRows = computed(() =>
  props.manual ? props.rowCount : table.getFilteredRowModel().rows.length
)

// Go back to the last page with rows when the current one no longer exists.
// Until rows arrive or loading ends the total is unknown, so the requested page is kept.
let isTotalKnown = false

watch(
  () => [totalRows.value ?? props.data.length, props.loading, localPagination.value] as const,
  ([total, loading, pagination], previous) => {
    if (total > 0 || (previous?.[1] && !loading)) isTotalKnown = true
    if (loading || !isTotalKnown) return

    // In manual mode without a total, the number of pages is not known.
    if (totalRows.value === undefined) return

    const lastPageIndex = Math.max(Math.ceil(total / pagination.pageSize) - 1, 0)
    if (pagination.pageIndex <= lastPageIndex) return

    localPagination.value = { ...pagination, pageIndex: lastPageIndex }
    emit('update:pagination', localPagination.value)
  },
  { immediate: true }
)

function resetFilters() {
  localSearch.value = ''
  localSorting.value = []
  columnsFilter.value = []

  const nextPagination = {
    ...localPagination.value,
    pageIndex: 0,
  }

  localPagination.value = nextPagination

  emit('update:search', '')
  emit('update:sorting', [])
  emit('update:pagination', nextPagination)
  emit('update:filter', columnsFilter.value)
}

function refresh() {
  emit('refresh')
}
</script>

<template>
  <div class="ui-data-table">
    <TableToolbar
      :search="localSearch"
      :search-placeholder="searchPlaceholder"
      :selected-count="selectedCount"
      :has-active-filters="hasActiveFilters"
      :labels="texts"
      @update:search="table.setGlobalFilter"
      @reset="resetFilters"
    >
      <template v-if="$slots.actions" #actions>
        <slot name="actions" :refresh="refresh" />
      </template>

      <template v-if="$slots['bulk-actions']" #bulk-actions>
        <slot name="bulk-actions" :selected-count="selectedCount"
          :rows="table.getSelectedRowModel().rows.map((row) => row.original)" />
      </template>
    </TableToolbar>

    <UiBaseTable
      :table="table"
      :loading="loading"
      :selectable="selectable"
      :empty-title="emptyTitle"
      :empty-text="emptyText"
      :max-height="maxHeight"
      :sticky-header="stickyHeader"
      :select-page-only="selectPageOnly"
      :labels="texts"
    />

    <TablePagination
      :page-index="localPagination.pageIndex"
      :page-size="localPagination.pageSize"
      :page-count="table.getPageCount()"
      :rows-in-page="table.getRowModel().rows.length"
      :total-rows="totalRows"
      :page-size-options="pageSizeOptions"
      :labels="texts"
      @update:page-index="table.setPageIndex"
      @update:page-size="table.setPageSize"
    />
  </div>
</template>

<style scoped>
@layer components {
  .ui-data-table {
    width: 100%;
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--vf-color-border);
    border-radius: var(--vf-radius-lg);
    background: var(--vf-color-surface);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
  }
}
</style>
