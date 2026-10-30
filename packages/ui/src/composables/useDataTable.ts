// packages/ui/src/components/data-table/useDataTable.ts
import { computed, ref, watch, type Ref } from 'vue'
import {
    FlexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useVueTable,
    type PaginationState,
    type RowSelectionState,
    type SortingState,
    type VisibilityState,
} from '@tanstack/vue-table'
import type { DataTableColumn } from '../components/data-table/types'

export interface UseDataTableOptions<T extends Record<string, unknown>> {
    data: Ref<T[]>
    columns: Ref<DataTableColumn<T>[]>
    total?: Ref<number>
    serverSide?: Ref<boolean>
    rowIdKey?: string
    initialPageSize?: number
    initialSearch?: string
    initialSorting?: SortingState
    initialColumnVisibility?: VisibilityState
    enableRowSelection?: boolean
}

export function useDataTable<T extends Record<string, unknown>>(
    options: UseDataTableOptions<T>
) {
    const sorting = ref<SortingState>(options.initialSorting ?? [])
    const globalFilter = ref(options.initialSearch ?? '')
    const rowSelection = ref<RowSelectionState>({})
    const columnVisibility = ref<VisibilityState>(
        options.initialColumnVisibility ?? {}
    )
    const pagination = ref<PaginationState>({
        pageIndex: 0,
        pageSize: options.initialPageSize ?? 10,
    })

    const rowIdKey = computed(() => options.rowIdKey ?? 'id')
    const serverSide = computed(() => options.serverSide?.value ?? false)
    const totalRows = computed(() => options.total?.value ?? options.data.value.length)

    // const tanstackColumns = computed<ColumnDef<T>[]>(() =>
    //     options.columns.value.map((column) => ({
    //         id: column.id,
    //         accessorKey: column.accessorKey as string | undefined,
    //         header: column.header,
    //         enableSorting: column.sortable ?? false,
    //         enableHiding: true,
    //         meta: {
    //             align: column.align ?? 'left',
    //             width: column.width,
    //         },
    //     }))
    // )

    const table = useVueTable({
        get data() {
            return options.data.value
        },
        get columns() {
            return options.columns.value//tanstackColumns.value
        },
        get state() {
            return {
                sorting: sorting.value,
                globalFilter: globalFilter.value,
                pagination: pagination.value,
                rowSelection: rowSelection.value,
                columnVisibility: columnVisibility.value,
            }
        },
        get manualSorting() {
            return serverSide.value
        },
        get manualPagination() {
            return serverSide.value
        },
        get manualFiltering() {
            return serverSide.value
        },
        get pageCount() {
            if (!serverSide.value) return undefined
            return pagination.value.pageSize
                ? Math.ceil(totalRows.value / pagination.value.pageSize)
                : 0
        },
        enableRowSelection: options.enableRowSelection ?? false,
        autoResetPageIndex: false,
        // autoResetRowSelection: false,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: (updater) => {
            sorting.value =
                typeof updater === 'function' ? updater(sorting.value) : updater
        },
        onGlobalFilterChange: (updater) => {
            globalFilter.value =
                typeof updater === 'function' ? updater(globalFilter.value) : updater
        },
        onPaginationChange: (updater) => {
            pagination.value =
                typeof updater === 'function' ? updater(pagination.value) : updater
        },
        onRowSelectionChange: (updater) => {
            rowSelection.value =
                typeof updater === 'function' ? updater(rowSelection.value) : updater
        },
        onColumnVisibilityChange: (updater) => {
            columnVisibility.value =
                typeof updater === 'function'
                    ? updater(columnVisibility.value)
                    : updater
        },
        getRowId: (row, index) => {
            const value = row[rowIdKey.value]
            return value != null ? String(value) : String(index)
        },
    })

    const selectedRows = computed(() =>
        table.getSelectedRowModel().rows.map((row) => row.original)
    )

    const filteredSelectedRows = computed(() =>
        table.getFilteredSelectedRowModel().rows.map((row) => row.original)
    )

    const selectedCount = computed(() => selectedRows.value.length)

    const pageCount = computed(() => {
        if (!pagination.value.pageSize) return 0
        return Math.ceil(totalRows.value / pagination.value.pageSize)
    })

    const canPreviousPage = computed(() => pagination.value.pageIndex > 0)
    const canNextPage = computed(() => pagination.value.pageIndex + 1 < pageCount.value)

    const visibleColumns = computed(() =>
        options.columns.value.map((column) => ({
            ...column,
            visible: column.id !== undefined && columnVisibility.value[column.id] !== false,
        }))
    )

    function setSearch(value: string) {
        globalFilter.value = value
        pagination.value = {
            ...pagination.value,
            pageIndex: 0,
        }
    }

    function setPage(pageIndex: number) {
        pagination.value = {
            ...pagination.value,
            pageIndex,
        }
    }

    function setPageSize(pageSize: number) {
        pagination.value = {
            pageIndex: 0,
            pageSize,
        }
    }

    function resetSelection() {
        rowSelection.value = {}
    }

    function clearSorting() {
        sorting.value = []
    }

    function toggleColumn(columnId: string) {
        const current = columnVisibility.value[columnId]
        columnVisibility.value = {
            ...columnVisibility.value,
            [columnId]: current === false ? true : false,
        }
    }

    watch(
        () => [globalFilter.value, sorting.value],
        () => {
            pagination.value = {
                ...pagination.value,
                pageIndex: 0,
            }
        },
        { deep: true }
    )

    return {
        table,
        FlexRender,

        sorting,
        globalFilter,
        pagination,
        rowSelection,
        columnVisibility,

        rowIdKey,
        serverSide,
        totalRows,
        pageCount,
        canPreviousPage,
        canNextPage,

        selectedRows,
        filteredSelectedRows,
        selectedCount,
        visibleColumns,

        setSearch,
        setPage,
        setPageSize,
        resetSelection,
        clearSorting,
        toggleColumn,
    }
}