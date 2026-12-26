import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UiTable from './UiTable.vue'

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'power', label: 'Power', align: 'right' as const, width: '8rem' },
]
const rows = [
  { id: 1, name: 'Pump', power: 20 },
  { id: 2, name: 'Fan', power: 5 },
]
const names = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('tbody tr').map((row) => row.find('td:not(.ui-table__cell--checkbox)').text())

describe('UiTable', () => {
  it('sorts from the header and announces it', async () => {
    const wrapper = mount(UiTable, { props: { columns, rows } })
    expect(wrapper.find('th').attributes('aria-sort')).toBe('none')

    await wrapper.find('th button').trigger('click')
    expect(wrapper.find('th').attributes('aria-sort')).toBe('ascending')
    expect(names(wrapper)).toEqual(['Fan', 'Pump'])
  })

  it('selects rows with named checkboxes', async () => {
    const wrapper = mount(UiTable, { props: { columns, rows, selectable: true } })
    await wrapper.find('input[aria-label="Select row 2"]').setValue(true)
    expect(wrapper.emitted('update:selectedRows')).toEqual([[[2]]])
    await wrapper.find('input[aria-label="Select all rows"]').setValue(true)
    expect(wrapper.emitted('update:selectedRows')![1]).toEqual([[1, 2]])
  })

  it('emits the selection only when a selected row leaves', async () => {
    const wrapper = mount(UiTable, { props: { columns, rows, selectable: true, selectedRows: [2] } })
    await wrapper.setProps({ rows: [...rows] })
    expect(wrapper.emitted('update:selectedRows')).toBeUndefined()
    await wrapper.setProps({ rows: rows.slice(0, 1) })
    expect(wrapper.emitted('update:selectedRows')).toEqual([[[]]])
  })

  it('has as many loading cells as columns, and an empty state', async () => {
    const wrapper = mount(UiTable, { props: { columns, rows: [], loading: true, selectable: true } })
    expect(wrapper.findAll('tbody tr')[0]!.findAll('td')).toHaveLength(3)
    await wrapper.setProps({ loading: false })
    expect(wrapper.text()).toContain('No data available')
  })

  it('is as wide as its columns need', () => {
    const minWidth = (selectable: boolean) =>
      (mount(UiTable, { props: { columns, rows, selectable } }).find('table').element as HTMLElement).style.minWidth
    expect(minWidth(false)).toContain('15.5rem')
    expect(minWidth(true)).toContain('18.625rem')
  })
})
