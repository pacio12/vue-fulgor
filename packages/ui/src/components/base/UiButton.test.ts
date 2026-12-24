import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import UiButton from './UiButton.vue'

describe('UiButton', () => {
  it('renders its label and forwards clicks and native attributes', async () => {
    const onClick = vi.fn()
    const wrapper = mount(UiButton, {
      slots: { default: 'Save' },
      attrs: { onClick, type: 'submit', 'aria-label': 'Save project' },
    })

    await wrapper.trigger('click')

    expect(wrapper.text()).toBe('Save')
    expect(wrapper.attributes('type')).toBe('submit')
    expect(wrapper.attributes('aria-label')).toBe('Save project')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('is disabled while loading', () => {
    const wrapper = mount(UiButton, { props: { loading: true } })

    expect(wrapper.attributes('disabled')).toBeDefined()
  })
})
