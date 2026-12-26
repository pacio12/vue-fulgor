import type { ColumnDef, PaginationState, RowData, SortingState, Table } from '@tanstack/vue-table'

/** What a column can set in `meta`. */
export interface DataTableColumnMeta {
  align?: 'left' | 'center' | 'right'
  /** CSS width of the column, such as `12rem` or `30%`. */
  width?: string
  /** Adds a filter button to the header. */
  filterable?: boolean
  /**
   * `text` (default) looks for the text, or compares the value when the column holds numbers.
   * `select` offers `filterOptions` and matches the whole value.
   */
  filterType?: 'text' | 'select'
  filterOptions?: { label: string; value: string }[]
}

declare module '@tanstack/vue-table' {
  // The parameters must have the same names as in TanStack Table.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-object-type
  interface ColumnMeta<TData extends RowData, TValue> extends DataTableColumnMeta {}
}

export type DataTableColumn<TData> = ColumnDef<TData, unknown>

// An index signature (`extends Record<string, unknown>`) makes any string a valid key: leave
// it out, so a misspelled field is a type error. Rows with no declared field accept any string.
type DeclaredKey<TData> = Extract<
  keyof { [K in keyof TData as string extends K ? never : K]: TData[K] },
  string
>
type DeclaredField<TData> = [DeclaredKey<TData>] extends [never] ? string : DeclaredKey<TData>

/** Identifies a record: the name of a unique field, or a function returning a unique value. */
export type DataTableRowKey<TData> =
  | DeclaredField<TData>
  | ((row: TData) => string | number)

/** Texts of the table. Replace them, for example, to translate them. */
export interface DataTableLabels {
  search: string
  reset: string
  selected: (count: number) => string
  selectAll: string
  selectRow: (row: number) => string
  filter: (column: string) => string
  filterValue: string
  applyFilter: string
  clearFilter: string
  /** `total` is undefined when the number of rows is not known. */
  range: (from: number, to: number, total?: number) => string
  pageSize: string
  pageSizeOption: (size: number) => string
  page: string
  pageCount: (count: number) => string
  firstPage: string
  previousPage: string
  nextPage: string
  lastPage: string
}

export const defaultLabels: DataTableLabels = {
  search: 'Search',
  reset: 'Reset',
  selected: (count) => `${count} selected`,
  selectAll: 'Select all rows',
  selectRow: (row) => `Select row ${row}`,
  filter: (column) => `Filter ${column}`,
  filterValue: 'Value',
  applyFilter: 'Apply',
  clearFilter: 'Remove filter',
  range: (from, to, total) => (total === undefined ? `${from}–${to}` : `${from}–${to} of ${total}`),
  pageSize: 'Rows per page',
  pageSizeOption: (size) => `${size} / page`,
  page: 'Page',
  pageCount: (count) => `of ${count}`,
  firstPage: 'First page',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  lastPage: 'Last page',
}

export interface BaseTableProps<TData extends object> {
  table: Table<TData>
  loading?: boolean
  selectable?: boolean
  emptyTitle?: string
  emptyText?: string
  /** Height after which the table scrolls inside itself, such as `24rem`. */
  maxHeight?: string
  /** Keeps the header in view. Only has an effect with `maxHeight`. */
  stickyHeader?: boolean
  selectPageOnly?: boolean
  labels?: Partial<DataTableLabels>
}

export interface DataTableProps<TData extends object> {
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

  maxHeight?: string
  stickyHeader?: boolean
  selectPageOnly?: boolean

  manual?: boolean
  rowCount?: number
  pageCount?: number

  search?: string
  sorting?: SortingState
  pagination?: PaginationState
  labels?: Partial<DataTableLabels>
}
