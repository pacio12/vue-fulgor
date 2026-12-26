import type { ColumnDef, FilterFn } from '@tanstack/vue-table'

/** Matches the whole value, or one of the values when the cell holds a list. */
const matchesOption: FilterFn<unknown> = (row, columnId, filterValue) => {
  const value = row.getValue(columnId)
  const values = Array.isArray(value) ? value : [value]
  return values.some((item) => String(item) === String(filterValue))
}

const comparisons: Record<string, (value: number, limit: number) => boolean> = {
  '': (value, limit) => value === limit,
  '=': (value, limit) => value === limit,
  '>': (value, limit) => value > limit,
  '>=': (value, limit) => value >= limit,
  '<': (value, limit) => value < limit,
  '<=': (value, limit) => value <= limit,
}

/** Looks for the text. Numbers are compared instead: `12`, `>12` or `<=12`. */
const matchesText: FilterFn<unknown> = (row, columnId, filterValue) => {
  const value = row.getValue(columnId)
  const text = String(filterValue).trim()
  if (!text) return true

  if (typeof value === 'number') {
    const [, operator = '', limit = ''] = text.match(/^(>=|<=|>|<|=)?\s*(.+)$/) ?? []
    return comparisons[operator]!(value, Number(limit))
  }

  return String(value ?? '').toLowerCase().includes(text.toLowerCase())
}

/** Gives the columns that are filterable from the header the filter their `meta` asks for. */
export function withColumnFilters<TData>(columns: ColumnDef<TData, unknown>[]): ColumnDef<TData, unknown>[] {
  return columns.map((column) => {
    if ('columns' in column && column.columns) {
      return { ...column, columns: withColumnFilters(column.columns) }
    }
    if (!column.meta?.filterable || column.filterFn) return column
    const filterFn = column.meta.filterType === 'select' ? matchesOption : matchesText
    return { ...column, filterFn: filterFn as FilterFn<TData> }
  })
}
