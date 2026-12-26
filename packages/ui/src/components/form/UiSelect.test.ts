import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import UiModal from '../base/UiModal.vue'
import UiSelect from './UiSelect.vue'

enableAutoUnmount(afterEach)

const options = [
  { label: 'Como', value: 'co' },
  { label: 'Milano', value: 'mi', disabled: true },
  { label: 'Monza', value: 'mb' },
  { label: 'Varese', value: 'va' },
]

function mountSelect(props: Record<string, unknown> = {}) {
  return mount(UiSelect, {
    props: { options, label: 'City', ...props },
    attachTo: document.body,
    global: { stubs: { transition: true } },
  })
}

const listbox = () => document.querySelector('[role="listbox"]')
const highlighted = () => document.querySelector('[data-highlighted]')?.textContent?.trim()

async function press(wrapper: VueWrapper, ...keys: string[]) {
  for (const key of keys) await wrapper.find('button').trigger('keydown', { key })
  await nextTick()
}

describe('UiSelect', () => {
  it('opens on the selected option and keeps the focus on the trigger', async () => {
    const wrapper = mountSelect({ modelValue: 'mb' })
    wrapper.vm.focus()
    await press(wrapper, 'ArrowDown')

    const trigger = wrapper.find('button')
    expect(highlighted()).toBe('Monza')
    expect(document.activeElement).toBe(trigger.element)
    expect(trigger.attributes('aria-activedescendant')).toBe(
      document.querySelector('[data-highlighted]')!.id,
    )
  })

  it('moves with arrows, Home and End, skipping disabled options', async () => {
    const wrapper = mountSelect()
    await press(wrapper, 'Enter')
    expect(highlighted()).toBe('Como')
    await press(wrapper, 'ArrowDown')
    expect(highlighted()).toBe('Monza')
    await press(wrapper, 'End')
    expect(highlighted()).toBe('Varese')
    await press(wrapper, 'Home')
    expect(highlighted()).toBe('Como')
    await press(wrapper, 'ArrowUp')
    expect(highlighted()).toBe('Varese')
  })

  it('finds an option by typing', async () => {
    const wrapper = mountSelect()
    await press(wrapper, 'm')
    expect(highlighted()).toBe('Monza')
    await press(wrapper, 'Enter')

    expect(wrapper.emitted('update:modelValue')).toEqual([['mb']])
    expect(listbox()).toBeNull()
  })

  it('gives the focus back to the trigger after searching', async () => {
    const wrapper = mountSelect({ searchable: true })
    wrapper.vm.focus()
    await wrapper.find('button').trigger('click')
    await nextTick()

    const search = document.querySelector<HTMLInputElement>('input[role="combobox"]')!
    expect(document.activeElement).toBe(search)
    search.value = 'var'
    search.dispatchEvent(new Event('input'))
    await nextTick()
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toEqual([['va']])
    expect(document.activeElement).toBe(wrapper.find('button').element)
  })

  it('keeps the highlighted option when the parent passes new options', async () => {
    const wrapper = mountSelect({ multiple: true, modelValue: [] })
    await press(wrapper, 'Enter', 'End')
    await wrapper.setProps({ options: options.map((option) => ({ ...option })) })

    expect(highlighted()).toBe('Varese')
  })

  it('closes with a press outside', async () => {
    const wrapper = mountSelect()
    await wrapper.find('button').trigger('click')
    expect(listbox()).not.toBeNull()

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(listbox()).toBeNull()
  })

  it('does not open while disabled', async () => {
    const wrapper = mountSelect({ disabled: true })
    await press(wrapper, 'ArrowDown')
    expect(listbox()).toBeNull()
  })

  it('emits the remote query after the pause, and asks for the whole list on closing', async () => {
    vi.useFakeTimers()
    const wrapper = mountSelect({ searchable: true, remote: true, debounce: 200 })
    await wrapper.find('button').trigger('click')
    const search = document.querySelector<HTMLInputElement>('input[role="combobox"]')!
    search.value = 'mi'
    search.dispatchEvent(new Event('input'))
    vi.advanceTimersByTime(200)
    search.dispatchEvent(new Event('input'))
    await wrapper.find('button').trigger('click')
    vi.advanceTimersByTime(200)
    vi.useRealTimers()

    expect(wrapper.emitted('search:query')).toEqual([['mi'], ['']])
  })

  it('takes its texts from labels', async () => {
    const wrapper = mountSelect({ options: [], labels: { empty: 'Nessun risultato' } })
    await wrapper.find('button').trigger('click')
    expect(document.querySelector('.ui-select__panel [role="status"]')!.textContent).toBe('Nessun risultato')
  })

  it('closes alone when Escape is pressed inside a modal', async () => {
    const modalOpen = ref(true)
    mount(
      () =>
        h(
          UiModal,
          { modelValue: modalOpen.value, 'onUpdate:modelValue': (value: boolean) => (modalOpen.value = value) },
          () => h(UiSelect, { options, label: 'City' }),
        ),
      { attachTo: document.body, global: { stubs: { transition: true } } },
    )
    await nextTick()
    const trigger = document.querySelector<HTMLElement>('.ui-select__trigger')!
    trigger.focus()
    trigger.click()
    await nextTick()
    await nextTick()
    expect(listbox()).not.toBeNull()

    const escape = () =>
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    escape()
    await nextTick()
    expect(listbox()).toBeNull()
    expect(modalOpen.value).toBe(true)
    expect(document.activeElement).toBe(trigger)

    escape()
    expect(modalOpen.value).toBe(false)
  })
})
