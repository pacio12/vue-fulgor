import type {
  ColumnDef,
  PaginationState,
  SortingState,
} from '@tanstack/vue-table'

export type DataTableAlign = 'left' | 'center' | 'right'

// export interface DataTableColumn<T = Record<string, unknown>> {
//   id: string
//   header: string
//   accessorKey?: keyof T | string
//   sortable?: boolean
//   visible?: boolean
//   align?: DataTableAlign
//   width?: string
// }

export type DataTableColumn<TData> = ColumnDef<TData, unknown>

export interface DataTableSorting {
  id: string
  desc: boolean
}

export interface DataTablePaginationState {
  pageIndex: number
  pageSize: number
}

export interface DataTableFetchParams {
  pageIndex: number
  pageSize: number
  search: string
  sorting: DataTableSorting[]
}

export interface DataTableBulkAction<T = Record<string, unknown>> {
  key: string
  label: string
  tone?: 'default' | 'danger'
  onClick: (rows: T[]) => void | Promise<void>
}

export interface DataTableProps<TData extends Record<string, unknown>> {
  data: TData[]
  columns: ColumnDef<TData, unknown>[]

  loading?: boolean
  selectable?: boolean
  searchPlaceholder?: string
  pageSizeOptions?: number[]
  initialPageSize?: number

  emptyTitle?: string
  emptyText?: string

  stickyHeader?: boolean
  selectPageOnly?: boolean

  manual?: boolean
  rowCount?: number
  pageCount?: number

  search?: string
  sorting?: SortingState
  pagination?: PaginationState
}