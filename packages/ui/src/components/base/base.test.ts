import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UiAlert from '../feedback/UiAlert.vue'
import UiBadge from './UiBadge.vue'
import UiCard from './UiCard.vue'
import UiIcon from './UiIcon.vue'

describe('UiBadge', () => {
  it('is neutral by default', () => {
    expect(mount(UiBadge).classes()).toContain('ui-badge--neutral')
  })
})

describe('UiCard', () => {
  it('has no header without a title or a header slot', () => {
    expect(mount(UiCard, { slots: { default: 'Body' } }).find('.ui-card__header').exists()).toBe(false)
    expect(mount(UiCard, { props: { title: 'Sales' } }).find('.ui-card__header').text()).toBe('Sales')
    expect(mount(UiCard, { props: { title: 'Sales' } }).find('h2').text()).toBe('Sales')
    expect(mount(UiCard, { props: { title: 'Sales', titleTag: 'h3' } }).find('h3').exists()).toBe(true)
    // An icon alone would be a heading without a name.
    expect(mount(UiCard, { props: { titleIcon: { name: 'info' } } }).find('h2').exists()).toBe(false)
    expect(mount(UiCard, { slots: { header: 'Custom' } }).find('.ui-card__header').text()).toBe('Custom')
  })
})

describe('UiIcon', () => {
  it('is hidden from screen readers unless it has a name', () => {
    const decorative = mount(UiIcon, { props: { name: 'check' } })
    expect(decorative.attributes('aria-hidden')).toBe('true')

    const named = mount(UiIcon, { props: { name: 'check' }, attrs: { 'aria-label': 'Done' } })
    expect(named.attributes('role')).toBe('img')
    expect(named.attributes('aria-hidden')).toBeUndefined()
  })
})

describe('UiAlert', () => {
  it('interrupts screen readers only for errors', () => {
    expect(mount(UiAlert).attributes('role')).toBeUndefined()
    expect(mount(UiAlert, { props: { variant: 'warning' } }).attributes('role')).toBeUndefined()
    expect(mount(UiAlert, { props: { variant: 'danger' } }).attributes('role')).toBe('alert')
  })

  it('emits dismiss from a named button', async () => {
    const wrapper = mount(UiAlert, { props: { dismissible: true, closeLabel: 'Chiudi' } })
    await wrapper.find('button[aria-label="Chiudi"]').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })
})
