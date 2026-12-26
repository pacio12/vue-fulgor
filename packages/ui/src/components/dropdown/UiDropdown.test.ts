import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import UiDropdown from './UiDropdown.vue'
import UiDropdownContent from './UiDropdownContent.vue'
import UiDropdownDivider from './UiDropdownDivider.vue'
import UiDropdownItem from './UiDropdownItem.vue'
import UiDropdownTrigger from './UiDropdownTrigger.vue'

enableAutoUnmount(afterEach)

const settle = async () => {
  await nextTick()
  await nextTick()
}
const menu = () => document.querySelector('[role="menu"]')
const focused = () => document.activeElement!.textContent
const press = async (key: string) => {
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await settle()
}

function mountMenu(onSelect = vi.fn()) {
  const wrapper = mount(
    () =>
      h(UiDropdown, () => [
        h(UiDropdownTrigger, () => 'Actions'),
        h(UiDropdownContent, { class: 'wide' }, () => [
          h(UiDropdownItem, { onSelect }, () => 'Edit'),
          h(UiDropdownItem, { disabled: true }, () => 'Share'),
          h(UiDropdownDivider),
          h(UiDropdownItem, { variant: 'danger' }, () => 'Delete'),
        ]),
      ]),
    { attachTo: document.body, global: { stubs: { transition: true } } },
  )
  const trigger = wrapper.find('button')
  trigger.element.focus()
  return { trigger, onSelect }
}

describe('UiDropdown', () => {
  it('opens with the focus on the first item, or on the last with the up arrow', async () => {
    const { trigger } = mountMenu()
    await trigger.trigger('click')
    await settle()
    expect(menu()!.classList).toContain('wide')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(focused()).toBe('Edit')

    await press('Escape')
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger.element)

    await press('ArrowUp')
    expect(focused()).toBe('Delete')
  })

  it('moves with the keyboard, skipping disabled items', async () => {
    const { trigger } = mountMenu()
    await trigger.trigger('click')
    await settle()
    await press('ArrowDown')
    expect(focused()).toBe('Delete')
    await press('ArrowDown')
    expect(focused()).toBe('Edit')
    await press('d')
    expect(focused()).toBe('Delete')
    await press('Home')
    expect(focused()).toBe('Edit')
  })

  it('gives the focus back before the action runs', async () => {
    let active: Element | null = null
    const { trigger } = mountMenu(vi.fn(() => (active = document.activeElement)))
    await trigger.trigger('click')
    await settle()
    ;(document.activeElement as HTMLElement).click()
    await settle()

    expect(active).toBe(trigger.element)
    expect(menu()).toBeNull()
  })

  it('closes from its trigger and with Tab', async () => {
    const { trigger } = mountMenu()
    await trigger.trigger('click')
    trigger.element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await trigger.trigger('click')
    expect(menu()).toBeNull()

    await trigger.trigger('click')
    await settle()
    await press('Tab')
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger.element)
  })
})
