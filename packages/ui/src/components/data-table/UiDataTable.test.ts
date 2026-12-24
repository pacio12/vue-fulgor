import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, expectTypeOf, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import type { ColumnDef, PaginationState, Table } from '@tanstack/vue-table'
import UiBaseTable from './UiBaseTable.vue'
import UiDataTable from './UiDataTable.vue'
import type { DataTableProps, DataTableRowKey } from './types'

type User = Record<string, unknown> & { id: number; name: string }

const giulia: User = { id: 1, name: 'Giulia' }
const marco: User = { id: 2, name: 'Marco' }
const sara: User = { id: 3, name: 'Sara' }
const luca: User = { id: 4, name: 'Luca' }
const users = [giulia, marco, sara, luca]

const columns: ColumnDef<User, unknown>[] = [{ accessorKey: 'name', header: 'Name' }]

// The generic component's props are not inferred by mount(), so they are typed here.
function mountTable(props: Partial<DataTableProps<User>> = {}) {
  return mount(UiDataTable as unknown as ReturnType<typeof defineComponent>, {
    props: { data: users, columns, selectable: true, ...props },
  }) as VueWrapper
}

function bodyRows(wrapper: VueWrapper) {
  return wrapper.findAll('tbody tr')
}

function rowNames(wrapper: VueWrapper) {
  return bodyRows(wrapper).map((row) => row.text())
}

function checkedNames(wrapper: VueWrapper) {
  return bodyRows(wrapper)
    .filter((row) => row.find<HTMLInputElement>('input[type="checkbox"]').element.checked)
    .map((row) => row.text())
}

async function toggleRow(wrapper: VueWrapper, name: string) {
  const row = bodyRows(wrapper).find((candidate) => candidate.text() === name)
  const input = row!.find<HTMLInputElement>('input[type="checkbox"]')
  await input.setValue(!input.element.checked)
}

function lastEmitted(wrapper: VueWrapper, event: string) {
  const calls = wrapper.emitted(event) ?? []
  return calls[calls.length - 1]?.[0]
}

describe('UiDataTable selection', () => {
  it('does not move to another record when the data is filtered outside the table', async () => {
    const wrapper = mountTable()
    await toggleRow(wrapper, 'Giulia')

    await wrapper.setProps({ data: [sara] })

    expect(checkedNames(wrapper)).toEqual([])
  })

  it('follows its record when rows are added before it', async () => {
    const wrapper = mountTable()
    await toggleRow(wrapper, 'Giulia')

    await wrapper.setProps({ data: [{ id: 9, name: 'Nuovo' }, ...users] })

    expect(checkedNames(wrapper)).toEqual(['Giulia'])
  })

  it('tells the parent when a selected record leaves the data', async () => {
    const wrapper = mountTable()
    await toggleRow(wrapper, 'Giulia')
    await toggleRow(wrapper, 'Sara')

    await wrapper.setProps({ data: [marco, sara] })

    expect(lastEmitted(wrapper, 'update:selection')).toEqual([sara])
    expect(checkedNames(wrapper)).toEqual(['Sara'])
  })

  it('does not select a new record that reuses the id of a removed one', async () => {
    const wrapper = mountTable()
    await toggleRow(wrapper, 'Luca')

    await wrapper.setProps({ data: [giulia, marco, sara] })
    await wrapper.setProps({ data: [giulia, marco, sara, { id: 4, name: 'Nuovo' }] })

    expect(checkedNames(wrapper)).toEqual([])
  })

  it('does not emit again when the same records are replaced by copies', async () => {
    const wrapper = mountTable()
    await toggleRow(wrapper, 'Giulia')

    await wrapper.setProps({ data: users.map((user) => ({ ...user })) })

    expect(wrapper.emitted('update:selection')).toHaveLength(1)
    expect(checkedNames(wrapper)).toEqual(['Giulia'])
  })

  it('keeps the selection while the table is loading', async () => {
    const wrapper = mountTable()
    await toggleRow(wrapper, 'Giulia')

    await wrapper.setProps({ loading: true, data: [] })
    await wrapper.setProps({ loading: false, data: [...users] })

    expect(checkedNames(wrapper)).toEqual(['Giulia'])
  })

  it('identifies records by the given key or function', async () => {
    const byCode = [
      { code: 'a', name: 'Alfa' },
      { code: 'b', name: 'Beta' },
    ]
    for (const rowKey of ['code', (row: Record<string, unknown>) => String(row.code)]) {
      const wrapper = mountTable({ data: byCode as unknown as User[], rowKey } as never)
      await toggleRow(wrapper, 'Alfa')

      await wrapper.setProps({ data: [...byCode].reverse() })

      expect(checkedNames(wrapper)).toEqual(['Alfa'])
    }
  })

  it('does not mix up ids with built-in object members or row positions', async () => {
    const data = [
      { id: 'constructor', name: 'Alfa' },
      { id: '__proto__', name: 'Beta' },
      { name: 'Senza id' },
      { id: '2', name: 'Delta' },
    ] as unknown as User[]
    const wrapper = mountTable({ data })

    await toggleRow(wrapper, 'Delta')

    expect(checkedNames(wrapper)).toEqual(['Delta'])
    expect(lastEmitted(wrapper, 'update:selection')).toEqual([data[3]])
  })

  it('is cleared when the page changes in manual mode', async () => {
    const wrapper = mountTable({
      manual: true,
      data: [giulia],
      rowCount: 4,
      pagination: { pageIndex: 0, pageSize: 1 },
    })
    await toggleRow(wrapper, 'Giulia')

    await wrapper.setProps({ data: [marco], pagination: { pageIndex: 1, pageSize: 1 } })

    expect(lastEmitted(wrapper, 'update:selection')).toEqual([])
  })

  it('only accepts declared fields as row key, even with an index signature', () => {
    interface Item extends Record<string, unknown> {
      code: string
    }

    expectTypeOf<'code'>().toExtend<DataTableRowKey<Item>>()
    expectTypeOf<'cod'>().not.toExtend<DataTableRowKey<Item>>()
    expectTypeOf<'any'>().toExtend<DataTableRowKey<Record<string, unknown>>>()
  })
})

describe('UiDataTable page', () => {
  it('goes back to the last page with rows when the data shrinks', async () => {
    const wrapper = mountTable({ initialPageSize: 1 })
    await wrapper.find('[aria-label="Go to last page"]').trigger('click')
    expect(rowNames(wrapper)).toEqual(['Luca'])

    await wrapper.setProps({ data: [giulia, marco] })

    expect(rowNames(wrapper)).toEqual(['Marco'])
    expect(wrapper.text()).toContain('2-2 of 2')
    expect(lastEmitted(wrapper, 'update:pagination')).toEqual({ pageIndex: 1, pageSize: 1 })
  })

  it('goes back to the first page when an external filter leaves no rows', async () => {
    const wrapper = mountTable({ initialPageSize: 1 })
    await wrapper.find('[aria-label="Go to last page"]').trigger('click')

    await wrapper.setProps({ data: [] })

    expect(lastEmitted(wrapper, 'update:pagination')).toEqual({ pageIndex: 0, pageSize: 1 })
  })

  it('keeps the requested page until the first rows arrive', async () => {
    const wrapper = mountTable({ data: [], pagination: { pageIndex: 2, pageSize: 1 } })
    expect(wrapper.emitted('update:pagination')).toBeUndefined()

    await wrapper.setProps({ data: users })

    expect(rowNames(wrapper)).toEqual(['Sara'])
  })

  it('corrects the page in manual mode when the total shrinks, not while it is unknown', async () => {
    const wrapper = mountTable({
      manual: true,
      data: [],
      loading: true,
      rowCount: 0,
      pagination: { pageIndex: 3, pageSize: 1 },
    })
    expect(wrapper.emitted('update:pagination')).toBeUndefined()

    await wrapper.setProps({ data: [luca], loading: false, rowCount: 4 })
    expect(wrapper.emitted('update:pagination')).toBeUndefined()

    await wrapper.setProps({ data: [], rowCount: 3 })
    expect(lastEmitted(wrapper, 'update:pagination')).toEqual({ pageIndex: 2, pageSize: 1 })
  })

  it('settles when the parent controls the pagination', async () => {
    const data = ref(users)
    const pagination = ref<PaginationState>({ pageIndex: 3, pageSize: 1 })
    const Parent = defineComponent(() => () =>
      h(UiDataTable as never, {
        data: data.value,
        columns,
        pagination: pagination.value,
        'onUpdate:pagination': (value: PaginationState) => (pagination.value = value),
      }),
    )
    const wrapper = mount(Parent) as VueWrapper

    data.value = [giulia, marco]
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()

    expect(pagination.value.pageIndex).toBe(1)
    expect(rowNames(wrapper)).toEqual(['Marco'])
  })

  it('is kept while a reload empties the data', async () => {
    const wrapper = mountTable({ pagination: { pageIndex: 2, pageSize: 1 } })

    await wrapper.setProps({ loading: true, data: [] })
    await wrapper.setProps({ loading: false, data: [...users] })

    expect(wrapper.emitted('update:pagination')).toBeUndefined()
    expect(rowNames(wrapper)).toEqual(['Sara'])
  })

  it('goes back to the first page when loading ends without rows', async () => {
    for (const manual of [true, false]) {
      const wrapper = mountTable({
        manual,
        data: [],
        loading: true,
        rowCount: 0,
        pagination: { pageIndex: 3, pageSize: 1 },
      })

      await wrapper.setProps({ loading: false })

      expect(lastEmitted(wrapper, 'update:pagination')).toEqual({ pageIndex: 0, pageSize: 1 })
    }
  })

  it('is not corrected in manual mode without a total', async () => {
    const wrapper = mountTable({
      manual: true,
      data: [sara],
      pagination: { pageIndex: 2, pageSize: 1 },
    })

    expect(wrapper.emitted('update:pagination')).toBeUndefined()
  })

  it('tells the parent when a column filter resets it', async () => {
    const wrapper = mountTable({ pagination: { pageIndex: 2, pageSize: 1 } })

    const { table } = (wrapper.findComponent(UiBaseTable as never) as VueWrapper).props() as {
      table: Table<User>
    }
    table.getColumn('name')!.setFilterValue('a')
    await wrapper.vm.$nextTick()

    expect(lastEmitted(wrapper, 'update:pagination')).toEqual({ pageIndex: 0, pageSize: 1 })
  })

  it('is corrected once when the parent keeps asking for a missing page', async () => {
    const corrections = ref<PaginationState[]>([])
    const Parent = defineComponent(() => () =>
      h('div', [
        String(corrections.value.length),
        h(UiDataTable as never, {
          data: users,
          columns,
          pagination: { pageIndex: 9, pageSize: 1 },
          'onUpdate:pagination': (value: PaginationState) => {
            corrections.value = [...corrections.value, value]
          },
        }),
      ]),
    )
    const wrapper = mount(Parent) as VueWrapper
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()

    expect(corrections.value).toEqual([{ pageIndex: 3, pageSize: 1 }])
    expect(rowNames(wrapper)).toEqual(['Luca'])
  })

  it('ignores the decimals typed in the page field', async () => {
    const wrapper = mountTable({ initialPageSize: 2 })
    const input = wrapper.find('.ui-table-pagination__input')

    await input.setValue('1.5')
    await input.trigger('blur')

    expect(rowNames(wrapper)).toEqual(['Giulia', 'Marco'])
  })
})
