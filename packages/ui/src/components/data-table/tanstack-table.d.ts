import '@tanstack/vue-table'
import type { RowData } from '@tanstack/vue-table'

declare module '@tanstack/vue-table' {
    interface ColumnMeta<TData extends RowData, TValue> {
        align?: 'left' | 'center' | 'right'
        width?: string
        filterable?: boolean
        filterType?: 'text' | 'select'
        filterOptions?: { label: string; value: string }[]
    }
}