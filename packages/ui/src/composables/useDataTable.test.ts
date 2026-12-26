import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import type { DataTableColumn } from '../components/data-table/types'
import { useDataTable } from './useDataTable'

interface Device {
  id: number
  name: string
}

describe('useDataTable', () => {
  it('goes back to the first page when a column filter changes', async () => {
    const data = ref<Device[]>(Array.from({ length: 30 }, (_, id) => ({ id, name: `Device ${id}` })))
    const columns = ref<DataTableColumn<Device>[]>([
      { accessorKey: 'name', header: 'Name', meta: { filterable: true } },
    ])
    const { table, pageCount, pagination, canNextPage, setPage } = useDataTable({ data, columns })
    expect(pageCount.value).toBe(3)
    setPage(2)

    table.getColumn('name')!.setFilterValue('device 7')
    await nextTick()

    expect(pagination.value.pageIndex).toBe(0)
    expect(pageCount.value).toBe(1)
    expect(canNextPage.value).toBe(false)
    expect(table.getRowModel().rows.map((row) => row.original.name)).toEqual(['Device 7'])
  })
})
