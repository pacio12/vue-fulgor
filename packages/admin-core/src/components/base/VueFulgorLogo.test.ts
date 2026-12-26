import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import VueFulgorLogo from './VueFulgorLogo.vue'

describe('VueFulgorLogo', () => {
  it('has an accessible name, unless it is decorative', () => {
    const named = mount(VueFulgorLogo)
    expect(named.attributes('role')).toBe('img')
    expect(named.attributes('aria-label')).toBe('VueFulgor')
    expect(named.attributes('aria-hidden')).toBeUndefined()

    const decorative = mount(VueFulgorLogo, { props: { label: '' } })
    expect(decorative.attributes('aria-hidden')).toBe('true')
    expect(decorative.attributes('role')).toBeUndefined()
    expect(decorative.attributes('aria-label')).toBeUndefined()
  })

  it('keeps the symbol at the same scale with and without the name', () => {
    const scales = (['mark', 'full'] as const).map((variant) => {
      const wrapper = mount(VueFulgorLogo, { props: { variant, size: 48 } })
      const [, , width, height] = wrapper.attributes('viewBox')!.split(' ').map(Number)
      return [Number(wrapper.attributes('width')) / width, Number(wrapper.attributes('height')) / height]
    })

    expect(scales).toEqual([[0.75, 0.75], [0.75, 0.75]])
  })

  it('uses the simplified symbol below 24px', () => {
    const viewBox = (size: number) =>
      mount(VueFulgorLogo, { props: { variant: 'mark', size } }).attributes('viewBox')

    expect(viewBox(16)).toBe('0 0 16 16')
    expect(viewBox(24)).toBe('0 1 64 64')
  })

  it('takes its colors from the text color and the accent token', () => {
    const wrapper = mount(VueFulgorLogo)

    expect(wrapper.attributes('fill')).toBe('currentColor')
    expect(wrapper.findAll('[fill]').map((path) => path.attributes('fill'))).toEqual([
      'currentColor',
      'var(--vf-color-accent)',
    ])
  })
})
