<script setup lang="ts" generic="TData extends Record<string, unknown>">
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
import type { DataTableProps } from './types'

const props = withDefaults(defineProps<DataTableProps<TData>>(), {
  loading: false,
  selectable: false,
  searchPlaceholder: 'Cerca...',
  pageSizeOptions: () => [10, 25, 50, 100],
  initialPageSize: 10,
  emptyTitle: 'Nessun dato disponibile',
  emptyText: 'Non ci sono elementi da mostrare in questa tabella.',
  manual: false,
  rowCount: undefined,
  pageCount: undefined,
  search: '',
  sorting: () => [],
  pagination: undefined,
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
  () => props.pagination,
  (value) => {
    if (!value) return
    localPagination.value = value
  },
  { deep: true }
)

const table = useVueTable<TData>({
  get data() {
    return props.data
  },
  get columns() {
    return props.columns
  },

  // rowCount reattivo tramite getter
  get rowCount() {
    if (!props.manual) return undefined
    return props.rowCount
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

  enableRowSelection: props.selectable,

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

    emit(
      'update:selection',
      table.getSelectedRowModel().rows.map((row) => row.original)
    )
  },

  manualPagination: props.manual,
  manualSorting: props.manual,
  manualFiltering: props.manual,
  autoResetPageIndex: false,

  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
})

const selectedCount = computed(() => table.getSelectedRowModel().rows.length)

const hasActiveFilters = computed(() => {
  return localSearch.value.trim().length > 0 || localSorting.value.length > 0 || columnsFilter.value.length > 0
})

const totalRows = computed(() => {
  if (props.manual) {
    return props.rowCount ?? props.data.length
  }

  return table.getFilteredRowModel().rows.length
})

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
    <TableToolbar :search="localSearch" :search-placeholder="searchPlaceholder" :selected-count="selectedCount"
      :has-active-filters="hasActiveFilters" @update:search="table.setGlobalFilter" @reset="resetFilters">
      <template v-if="$slots.actions" #actions>
        <slot name="actions" :refresh="refresh" />
      </template>

      <template v-if="$slots['bulk-actions']" #bulk-actions>
        <slot name="bulk-actions" :selected-count="selectedCount"
          :rows="table.getSelectedRowModel().rows.map((row) => row.original)" />
      </template>
    </TableToolbar>

    <UiBaseTable :table="table" :loading="loading" :selectable="selectable" :empty-title="emptyTitle"
      :empty-text="emptyText" :sticky-header="stickyHeader" :select-page-only="selectPageOnly" />

    <TablePagination :page-index="table.getState().pagination.pageIndex"
      :page-size="table.getState().pagination.pageSize" :page-count="table.getPageCount()" :total-rows="totalRows"
      :can-previous-page="table.getCanPreviousPage()" :can-next-page="table.getCanNextPage()"
      :page-size-options="pageSizeOptions" @update:pageIndex="table.setPageIndex"
      @update:pageSize="table.setPageSize" />
  </div>
</template>

<style scoped>
.ui-data-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: calc(var(--radius) + var(--space-4));
  background: var(--color-surface);
  overflow: hidden;
}
</style>