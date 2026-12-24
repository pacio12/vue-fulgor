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

// `extends Record<string, unknown>` makes any string a valid key: leave that out,
// so a misspelled field is a type error. Rows with no declared field accept any string.
type DeclaredKey<TData> = Extract<
  keyof { [K in keyof TData as string extends K ? never : K]: TData[K] },
  string
>
type DeclaredField<TData> = [DeclaredKey<TData>] extends [never] ? string : DeclaredKey<TData>

/** Identifies a record: the name of a unique field, or a function returning a unique value. */
export type DataTableRowKey<TData> =
  | DeclaredField<TData>
  | ((row: TData) => string | number)

export interface DataTableProps<TData extends Record<string, unknown>> {
  data: TData[]
  columns: ColumnDef<TData, unknown>[]
  rowKey?: DataTableRowKey<TData>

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