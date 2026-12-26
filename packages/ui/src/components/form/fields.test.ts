import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import UiCheckbox from '../base/UiCheckbox.vue'
import UiRadio from '../base/UiRadio.vue'
import UiSwitch from '../base/UiSwitch.vue'
import UiInput from './UiInput.vue'
import UiSelect from './UiSelect.vue'
import UiTextArea from './UiTextArea.vue'

const fields: [string, Component, string, Record<string, unknown>][] = [
  ['UiInput', UiInput, 'input', {}],
  ['UiTextArea', UiTextArea, 'textarea', {}],
  ['UiSelect', UiSelect, 'button', { options: [] }],
  ['UiCheckbox', UiCheckbox, 'input', {}],
  ['UiSwitch', UiSwitch, 'input', {}],
  ['UiRadio', UiRadio, 'input', { name: 'plan', value: 'a' }],
]

describe.each(fields)('%s', (_, component, control, props) => {
  it('links the label to the control', () => {
    const wrapper = mount(component, { props: { ...props, label: 'Field' } })

    expect(wrapper.find('label').text()).toBe('Field')
    expect(wrapper.find('label').attributes('for')).toBe(wrapper.find(control).attributes('id'))
  })

  it('puts native attributes on the control, class and style on the container', () => {
    const wrapper = mount(component, {
      props,
      attrs: { 'aria-label': 'Name', 'data-test': 'x', class: 'mt-4', style: 'color: red' },
    })
    const element = wrapper.find(control)

    expect(element.attributes()).toMatchObject({ 'aria-label': 'Name', 'data-test': 'x' })
    expect(element.classes()).not.toContain('mt-4')
    expect(wrapper.classes()).toContain('mt-4')
    expect(wrapper.attributes('style')).toContain('red')
    expect(wrapper.attributes('data-test')).toBeUndefined()
  })

  it('describes the control with the hint, or with the error in its place', async () => {
    const wrapper = mount(component, {
      props: { ...props, hint: 'A hint' },
      attrs: { 'aria-describedby': 'other' },
    })
    const describedBy = () =>
      wrapper.find(control).attributes('aria-describedby')!.split(' ')

    expect(describedBy()[0]).toBe('other')
    expect(wrapper.find(`[id="${describedBy()[1]}"]`).text()).toBe('A hint')
    expect(wrapper.find(control).attributes('aria-invalid')).toBeUndefined()

    await wrapper.setProps({ error: 'Wrong' })
    expect(wrapper.find(`[id="${describedBy()[1]}"]`).text()).toBe('Wrong')
    expect(wrapper.find(control).attributes('aria-invalid')).toBe('true')
  })

  it('can be disabled and focused from outside', async () => {
    const wrapper = mount(component, { props, attachTo: document.body })
    ;(wrapper.vm as unknown as { focus: () => void }).focus()
    expect(document.activeElement).toBe(wrapper.find(control).element)

    await wrapper.setProps({ disabled: true })
    expect(wrapper.find(control).attributes('disabled')).toBeDefined()
    wrapper.unmount()
  })
})

describe('models', () => {
  it('UiInput gives numbers for the number type', async () => {
    const wrapper = mount(UiInput, { props: { type: 'number' } })
    await wrapper.find('input').setValue('12')
    expect(wrapper.emitted('update:modelValue')).toEqual([[12]])
  })

  it('UiRadio selects its own value', async () => {
    const wrapper = mount(UiRadio, { props: { name: 'plan', value: 'b', modelValue: 'a' } })
    expect(wrapper.find('input').element.checked).toBe(false)
    await wrapper.find('input').setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
  })

  it('UiCheckbox shows the indeterminate state', async () => {
    const wrapper = mount(UiCheckbox, { props: { indeterminate: true } })
    expect(wrapper.find('input').element.indeterminate).toBe(true)
    await wrapper.setProps({ indeterminate: false })
    expect(wrapper.find('input').element.indeterminate).toBe(false)
  })

  it('UiSwitch is announced as a switch', () => {
    expect(mount(UiSwitch).find('input').attributes('role')).toBe('switch')
  })
})

describe('UiTextArea counter', () => {
  it('is in English by default and can be replaced', async () => {
    const wrapper = mount(UiTextArea, { props: { modelValue: 'ciao', showCounter: true } })
    expect(wrapper.text()).toBe('4 characters')

    await wrapper.setProps({ counterText: (length: number) => `${length} caratteri` })
    expect(wrapper.text()).toBe('4 caratteri')
  })
})
