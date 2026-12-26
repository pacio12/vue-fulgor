import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import UiConfirmDialog from '../components/base/UiConfirmDialog.vue'
import UiConfirmDialogHost from '../components/base/UiConfirmDialogHost.vue'
import UiMessageDialog from '../components/base/UiMessageDialog.vue'
import UiModal from '../components/base/UiModal.vue'
import { useConfirm } from './useConfirm'
import { useOverlay } from './useOverlay'

enableAutoUnmount(afterEach)

let opener: HTMLButtonElement
beforeEach(() => {
  opener = document.createElement('button')
  document.body.append(opener)
  opener.focus()
})
afterEach(() => opener.remove())

const global = { stubs: { transition: true } }
const settle = async () => {
  await nextTick()
  await nextTick()
}
const dialogs = () => [...document.querySelectorAll<HTMLElement>('[aria-modal="true"]')]
const backdrop = (dialog: HTMLElement) => dialog.parentElement!

function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  document.activeElement!.dispatchEvent(event)
  return event
}

function mountModal(props: Record<string, unknown> = {}, slot = '<input class="first" /><input class="last" />') {
  return mount(UiModal, {
    props: { modelValue: true, title: 'Edit', ...props },
    slots: { default: slot },
    attachTo: document.body,
    global,
  })
}

const Panel = defineComponent({
  props: { open: { type: Boolean, default: true } },
  emits: ['close'],
  setup(props, { emit }) {
    const container = ref<HTMLElement | null>(null)
    useOverlay({ open: () => props.open, container, onClose: () => emit('close') })
    return () => (props.open ? h('div', { ref: container }) : null)
  },
})
const mountPanel = () => mount(Panel, { attachTo: document.body })

describe('UiModal', () => {
  it('locks the page, moves the focus inside and gives it back on closing', async () => {
    const wrapper = mountModal({ modelValue: false })
    expect(document.documentElement.style.overflow).toBe('')

    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Close dialog')

    await wrapper.setProps({ modelValue: false })
    await settle()
    expect(document.documentElement.style.overflow).toBe('')
    expect(document.activeElement).toBe(opener)
  })

  it('gives the focus back while it is still fading out', async () => {
    const wrapper = mount(UiModal, {
      props: { modelValue: true, title: 'Edit' },
      attachTo: document.body,
      global: { stubs: { transition: false } },
    })
    await settle()
    expect(document.activeElement).not.toBe(opener)
    await wrapper.setProps({ modelValue: false })

    expect(dialogs()).toHaveLength(1)
    expect(document.activeElement).toBe(opener)
    // jsdom never ends the transition.
    backdrop(dialogs()[0]!).remove()
  })

  it('releases the page when it is removed while open', async () => {
    const wrapper = mountModal()
    await settle()
    wrapper.unmount()

    expect(document.documentElement.style.overflow).toBe('')
    expect(document.activeElement).toBe(opener)
  })

  it('keeps the focus inside', async () => {
    mountModal()
    await settle()
    const last = document.querySelector<HTMLElement>('.last')!

    press('Tab', { shiftKey: true })
    expect(document.activeElement).toBe(last)
    press('Tab')
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Close dialog')

    opener.focus()
    expect(dialogs()[0]!.contains(document.activeElement)).toBe(true)
  })

  it('focuses the element asked for', async () => {
    mountModal({ initialFocus: '.last' })
    await settle()
    expect(document.activeElement!.className).toBe('last')
  })

  it('closes from the backdrop only when the press began there', async () => {
    const wrapper = mountModal()
    await settle()
    const [dialog] = dialogs()
    const fire = (target: HTMLElement, type: string) =>
      target.dispatchEvent(new Event(type, { bubbles: true }))

    // A text selection that ends outside.
    fire(dialog!, 'pointerdown')
    fire(backdrop(dialog!), 'click')
    expect(wrapper.emitted('close')).toBeUndefined()

    fire(backdrop(dialog!), 'pointerdown')
    fire(backdrop(dialog!), 'click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('stays open when the press on its backdrop closes something above it', async () => {
    const below = mountModal()
    await settle()
    const [dialog] = dialogs()
    const panel = mountPanel()
    await settle()

    // In a browser the panel is already gone when the event reaches the backdrop.
    const removePanel = () => panel.setProps({ open: false })
    document.addEventListener('pointerdown', removePanel, { capture: true, once: true })
    backdrop(dialog!).dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await settle()
    backdrop(dialog!).click()

    expect(panel.emitted('close')).toHaveLength(1)
    expect(below.emitted('close')).toBeUndefined()
  })

  it('gives the focus back to the page when two close together', async () => {
    const below = mountModal({ modelValue: false }, '<button class="delete">Delete</button>')
    await below.setProps({ modelValue: true })
    await settle()
    document.querySelector<HTMLElement>('.delete')!.focus()
    const above = mountModal({ title: 'Sure?' })
    await settle()

    below.setProps({ modelValue: false })
    above.setProps({ modelValue: false })
    await settle()
    expect(document.activeElement).toBe(opener)
  })

  it('gives Escape to the last one opened, which is also in front', async () => {
    // Mounted in the opposite order.
    const second = mountModal({ modelValue: false, title: 'Second' })
    const first = mountModal({ title: 'First' })
    await settle()
    await second.setProps({ modelValue: true })
    await settle()

    const level = (index: number) => Number(backdrop(dialogs()[index]!).style.zIndex.match(/\+ (\d+)/)![1])
    const names = dialogs().map((dialog) => dialog.querySelector('h2')!.textContent)
    expect(level(names.indexOf('Second'))).toBeGreaterThan(level(names.indexOf('First')))

    press('Escape')
    expect(second.emitted('close')).toHaveLength(1)
    expect(first.emitted('close')).toBeUndefined()
  })

  it('stops Escape even when it does not close', async () => {
    const below = mountModal()
    await settle()
    const above = mountModal({ closeOnEsc: false })
    await settle()

    expect(press('Escape').defaultPrevented).toBe(true)
    expect(above.emitted('close')).toBeUndefined()
    expect(below.emitted('close')).toBeUndefined()
  })

  it('goes back to its size after full screen', async () => {
    const wrapper = mountModal({ resizable: true, size: 'sm' })
    const dialog = dialogs()[0]!
    const toggle = () => dialog.querySelector<HTMLElement>('[aria-label*="full screen"]')!.click()

    toggle()
    await nextTick()
    expect(dialog.classList).toContain('ui-modal--fullscreen')
    toggle()
    await nextTick()
    expect(dialog.classList).toContain('ui-modal--sm')
    wrapper.unmount()
  })
})

describe('UiMessageDialog', () => {
  it('emits close once', async () => {
    const wrapper = mount(UiMessageDialog, {
      props: { modelValue: true, title: 'Saved' },
      attachTo: document.body,
      global,
    })
    await settle()
    expect(document.activeElement!.textContent).toBe('OK')
    ;(document.activeElement as HTMLElement).click()

    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  })
})

describe('UiConfirmDialog', () => {
  it('confirms once on a double click', async () => {
    const wrapper = mount(UiConfirmDialog, {
      props: { modelValue: true, title: 'Delete?' },
      attachTo: document.body,
      global: { stubs: { transition: false } },
    })
    await settle()
    const button = [...dialogs()[0]!.querySelectorAll('button')].pop()!
    button.click()
    await wrapper.setProps({ modelValue: false })
    button.click()

    expect(wrapper.emitted('confirm')).toHaveLength(1)
    backdrop(dialogs()[0]!).remove()
  })
})

describe('useConfirm', () => {
  async function ask(options: Partial<Parameters<ReturnType<typeof useConfirm>['confirm']>[0]> = {}) {
    const answer = vi.fn()
    useConfirm().confirm({ title: 'Delete?', ...options }).then(answer)
    await settle()
    return answer
  }

  it('resolves with the choice, starting from the safe one', async () => {
    mount(UiConfirmDialogHost, { attachTo: document.body, global })
    const answer = await ask({ confirmText: 'Delete' })

    expect(dialogs()[0]!.getAttribute('role')).toBe('alertdialog')
    expect(document.activeElement!.textContent!.trim()).toBe('Cancel')
    ;[...dialogs()[0]!.querySelectorAll('button')].find((button) => button.textContent!.trim() === 'Delete')!.click()
    await settle()

    expect(answer).toHaveBeenCalledWith(true)
    expect(dialogs()).toHaveLength(0)
  })

  it('answers no when the host is removed', async () => {
    const host = mount(UiConfirmDialogHost, { attachTo: document.body, global })
    const answer = await ask()
    host.unmount()
    await settle()
    expect(answer).toHaveBeenCalledWith(false)

    mount(UiConfirmDialogHost, { attachTo: document.body, global })
    await settle()
    expect(dialogs()).toHaveLength(0)
  })

  it('respects closeOnEsc and closeOnBackdrop', async () => {
    mount(UiConfirmDialogHost, { attachTo: document.body, global })
    const answer = await ask({ closeOnEsc: false, closeOnBackdrop: false })

    press('Escape')
    backdrop(dialogs()[0]!).dispatchEvent(new Event('pointerdown', { bubbles: true }))
    backdrop(dialogs()[0]!).click()
    await settle()
    expect(answer).not.toHaveBeenCalled()

    const next = await ask()
    expect(answer).toHaveBeenCalledWith(false)
    press('Escape')
    await settle()
    expect(next).toHaveBeenCalledWith(false)
  })
})
