import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick, ref, type defineComponent } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import type { DataTableProps } from './types'
import UiDataTable from './UiDataTable.vue'

enableAutoUnmount(afterEach)

// A plain interface, without an index signature.
interface Device {
  id: number
  name: string
  state: string
  power: number
}

const data: Device[] = [
  { id: 1, name: 'Pump', state: 'active', power: 12 },
  { id: 2, name: 'Fan', state: 'inactive', power: 120 },
  { id: 3, name: 'Valve', state: 'active', power: 5 },
]
const columns: ColumnDef<Device, unknown>[] = [
  { accessorKey: 'name', header: 'Name' },
  {
    accessorKey: 'state',
    header: 'State',
    meta: {
      filterable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
  },
  {
    accessorKey: 'power',
    header: () => 'Power',
    meta: { filterable: true, align: 'right', width: '8rem' },
  },
]

function mountTable(props: Partial<DataTableProps<Device>> = {}) {
  return mount(UiDataTable as unknown as ReturnType<typeof defineComponent>, {
    props: { data, columns, ...props },
    attachTo: document.body,
  }) as VueWrapper
}

const names = (wrapper: VueWrapper) =>
  wrapper.findAll('tbody tr').map((row) => row.find('td:not(.ui-table__cell--checkbox)').text())
const popover = () => document.querySelector<HTMLElement>('.ui-column-filter')

async function filterPower(wrapper: VueWrapper, text: string) {
  await wrapper.find('[aria-label="Filter power"]').trigger('click')
  const input = popover()!.querySelector('input')!
  input.value = text
  input.dispatchEvent(new Event('input'))
  popover()!.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
  await nextTick()
}

describe('UiDataTable column filters', () => {
  it('match the whole value for a select', async () => {
    const wrapper = mountTable()
    await wrapper.find('[aria-label="Filter State"]').trigger('click')
    popover()!.querySelector<HTMLElement>('.ui-column-filter__option')!.click()
    await nextTick()

    expect(names(wrapper)).toEqual(['Pump', 'Valve'])
    expect(popover()).toBeNull()
  })

  it.each([
    ['12', ['Pump']],
    ['> 12', ['Fan']],
    ['<=12', ['Pump', 'Valve']],
    ['abc', []],
  ])('compare numbers: %s', async (text, expected) => {
    const wrapper = mountTable()
    await filterPower(wrapper, text)
    expect(names(wrapper).filter((name) => data.some((device) => device.name === name))).toEqual(expected)
  })

  it('focus the field and give the focus back on Escape', async () => {
    const wrapper = mountTable()
    const button = wrapper.find<HTMLButtonElement>('[aria-label="Filter power"]')
    button.element.focus()
    await button.trigger('click')
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(popover()!.querySelector('input'))

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(popover()).toBeNull()
    expect(document.activeElement).toBe(button.element)
  })
})

describe('UiDataTable options', () => {
  it('apply the width and alignment of a column, header included', () => {
    const [name, , power] = mountTable().findAll('thead th')

    expect(power!.attributes('style')).toContain('width: 8rem')
    expect(power!.classes()).toContain('ui-table__cell--right')
    expect(name!.attributes('style') ?? '').not.toContain('width')
  })

  it('use pageCount when the number of rows is not known', async () => {
    const wrapper = mountTable({ manual: true, pageCount: 7, initialPageSize: 3 })

    expect(wrapper.text()).toContain('of 7')
    expect(wrapper.find('.ui-table-pagination [role="status"]').text()).toBe('1–3')
    await wrapper.find('[aria-label="Last page"]').trigger('click')
    expect(wrapper.emitted('update:pagination')).toEqual([[{ pageIndex: 6, pageSize: 3 }]])
  })

  it('react to selectable', async () => {
    const wrapper = mountTable({ selectable: false })
    await wrapper.setProps({ selectable: true })
    await wrapper.find('input[aria-label="Select row 1"]').setValue(true)
    expect(wrapper.emitted('update:selection')).toEqual([[[data[0]]]])

    await wrapper.setProps({ selectable: false })
    expect(wrapper.emitted('update:selection')![1]).toEqual([[]])
  })

  it('search a column that is empty in the first row', () => {
    const wrapper = mountTable({
      data: [{ ...data[0]!, state: null as never }, data[1]!],
      search: 'inact',
    })
    expect(names(wrapper)).toEqual(['Fan'])
  })

  it('follow rows added in place', async () => {
    const rows = ref(data.slice(0, 1))
    const wrapper = mountTable({ data: rows.value })
    rows.value.push(data[1]!)
    await nextTick()
    expect(names(wrapper)).toEqual(['Pump', 'Fan'])
  })

  it('announce the sorting of an ungrouped column once', () => {
    const wrapper = mountTable({
      columns: [columns[0]!, { header: 'Group', columns: [columns[1]!] }],
    })
    expect(wrapper.findAll('thead tr')[0]!.findAll('[aria-sort]')).toHaveLength(0)
    expect(wrapper.findAll('thead tr')[1]!.findAll('[aria-sort]')).toHaveLength(2)
  })

  it('react to manual', async () => {
    const wrapper = mountTable({ initialPageSize: 1 })
    expect(names(wrapper)).toEqual(['Pump'])
    await wrapper.setProps({ manual: true, rowCount: 3 })
    expect(names(wrapper)).toEqual(['Pump', 'Fan', 'Valve'])
  })

  it('make the header sticky only when the table scrolls', async () => {
    const wrapper = mountTable()
    expect(wrapper.find('.ui-table__head--sticky').exists()).toBe(false)
    await wrapper.setProps({ maxHeight: '20rem' })
    expect(wrapper.find('.ui-table__head--sticky').exists()).toBe(true)
    expect(wrapper.find('.ui-table-scroll').attributes('style')).toContain('max-height: 20rem')
  })

  it('name the search field, with its icon, and take texts from labels', () => {
    const wrapper = mountTable({ labels: { search: 'Cerca', lastPage: 'Ultima pagina' } })
    const search = wrapper.find('.ui-table-toolbar')

    expect(search.find('input').attributes('aria-label')).toBe('Cerca')
    expect(search.find('svg').exists()).toBe(true)
    expect(wrapper.find('[aria-label="Ultima pagina"]').exists()).toBe(true)
  })

  it('keep the focus when the actions of the selection go away', async () => {
    const wrapper = mount(UiDataTable as unknown as ReturnType<typeof defineComponent>, {
      props: { data, columns, selectable: true },
      slots: { 'bulk-actions': '<button class="remove">Remove</button>' },
      attachTo: document.body,
    })
    await wrapper.find('tbody input').setValue(true)
    wrapper.find<HTMLElement>('.remove').element.focus()
    await wrapper.setProps({ data: data.slice(1) })
    await nextTick()
    await nextTick()

    expect(wrapper.find('.remove').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('.ui-table-toolbar input').element)
  })
})
