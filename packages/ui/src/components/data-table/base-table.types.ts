// components/data-table/base-table.types.ts
import type { Table } from '@tanstack/vue-table'

export interface FilterOption {
  label: string
  value: string
}

export interface BaseTableMeta {
    align?: 'left' | 'center' | 'right'
    width?: string
    filterable?: boolean
    filterType?: 'text' | 'select' | undefined
    filterOptions?: FilterOption[]
}

export interface BaseTableProps<TData extends Record<string, unknown>> {
    table: Table<TData>
    loading?: boolean
    selectable?: boolean
    emptyTitle?: string
    emptyText?: string
    stickyHeader?: boolean
    selectPageOnly?: boolean
}
