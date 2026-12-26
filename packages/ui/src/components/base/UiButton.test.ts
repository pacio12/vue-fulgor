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

  it('does not submit forms unless asked to', () => {
    expect(mount(UiButton).attributes('type')).toBe('button')
  })

  it('is disabled and busy while loading, with a spinner in place of the icon', () => {
    const wrapper = mount(UiButton, { props: { loading: true, icon: 'plus' } })

    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('svg').exists()).toBe(false)
  })

  it('is square without a label', () => {
    expect(mount(UiButton, { props: { icon: 'plus' } }).classes()).toContain('ui-btn--icon-only')
    expect(mount(UiButton, { slots: { default: 'Add' } }).classes()).not.toContain('ui-btn--icon-only')
  })

  it('keeps the classes passed by the parent', () => {
    // jsdom ignores cascade layers: that utilities win is checked by layers.test.ts.
    const wrapper = mount(UiButton, { props: { block: true }, attrs: { class: 'w-40' } })

    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ui-btn--block', 'w-40']))
  })
})
