import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { useToast } from '../../composables/useToast'
import UiToastViewport from './UiToastViewport.vue'

enableAutoUnmount(afterEach)

const toast = useToast()
const viewport = () => document.querySelector('.ui-toast-viewport')!
const messages = () => toast.toasts.value.map((item) => item.message)

beforeEach(() => {
  vi.useFakeTimers()
  mount(UiToastViewport, { attachTo: document.body, global: { stubs: { transitionGroup: true } } })
})
afterEach(() => {
  toast.toasts.value.forEach((item) => toast.remove(item.id))
  vi.useRealTimers()
})

describe('UiToastViewport', () => {
  it('removes toasts after 4 seconds, but keeps the errors', () => {
    toast.success('Saved')
    toast.danger('Failed')
    vi.advanceTimersByTime(3999)
    expect(messages()).toEqual(['Saved', 'Failed'])
    vi.advanceTimersByTime(1)
    expect(messages()).toEqual(['Failed'])
    vi.advanceTimersByTime(60_000)
    expect(messages()).toEqual(['Failed'])
  })

  it('waits while the pointer is on it', async () => {
    toast.info('Exporting')
    await nextTick()
    vi.advanceTimersByTime(1000)
    viewport().dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    vi.advanceTimersByTime(60_000)
    expect(messages()).toEqual(['Exporting'])

    viewport().dispatchEvent(new MouseEvent('mouseleave'))
    await nextTick()
    vi.advanceTimersByTime(2999)
    expect(messages()).toEqual(['Exporting'])
    vi.advanceTimersByTime(1)
    expect(messages()).toEqual([])
  })

  it('gives the focus back when it is closed from the keyboard, and starts again', async () => {
    const button = document.createElement('button')
    document.body.append(button)
    toast.danger('Failed')
    toast.info('Exporting')
    await nextTick()

    button.focus()
    const close = document.querySelector<HTMLElement>('.ui-toast-viewport button')!
    close.focus()
    await nextTick()
    vi.advanceTimersByTime(60_000)
    expect(messages()).toEqual(['Failed', 'Exporting'])

    close.click()
    await nextTick()
    expect(document.activeElement).toBe(button)
    expect(messages()).toEqual(['Exporting'])
    vi.advanceTimersByTime(4000)
    expect(messages()).toEqual([])
    button.remove()
  })
})
