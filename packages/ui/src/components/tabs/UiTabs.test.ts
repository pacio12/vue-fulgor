import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import UiTabs from './UiTabs.vue'
import UiTabsContent from './UiTabsContent.vue'
import UiTabsList from './UiTabsList.vue'
import UiTabsTrigger from './UiTabsTrigger.vue'

function mountTabs(props: Record<string, unknown> = {}) {
  return mount(UiTabs, {
    props,
    slots: {
      default: () => [
        h(UiTabsList, () => [
          h(UiTabsTrigger, { value: 'none', disabled: true }, () => 'None'),
          h(UiTabsTrigger, { value: 'my data' }, () => 'Data'),
          h(UiTabsTrigger, { value: 'log' }, () => 'Log'),
        ]),
        h(UiTabsContent, { value: 'my data' }, () => 'Data panel'),
        h(UiTabsContent, { value: 'log' }, () => 'Log panel'),
      ],
    },
    attachTo: document.body,
  })
}

describe('UiTabs', () => {
  it('starts from the first enabled tab and links it to its panel', async () => {
    const wrapper = mountTabs()
    await nextTick()
    const tab = wrapper.find('[aria-selected="true"]')

    expect(tab.text()).toBe('Data')
    expect(tab.attributes('aria-controls')).not.toMatch(/\s/)
    const panel = wrapper.find(`[id="${tab.attributes('aria-controls')}"]`)
    expect(panel.text()).toBe('Data panel')
    expect(panel.attributes('aria-labelledby')).toBe(tab.attributes('id'))
    expect(wrapper.text()).not.toContain('Log panel')
    wrapper.unmount()
  })

  it('moves with the arrows, skipping disabled tabs', async () => {
    const wrapper = mountTabs()
    await nextTick()
    const data = wrapper.findAll('[role="tab"]')[1]!
    ;(data.element as HTMLElement).focus()
    await data.trigger('keydown', { key: 'ArrowLeft' })

    expect(document.activeElement!.textContent).toBe('Log')
    expect(wrapper.emitted('update:modelValue')).toEqual([['log']])
    expect(wrapper.text()).toContain('Log panel')
    wrapper.unmount()
  })

  it('stays reachable when the model matches no tab', async () => {
    const wrapper = mountTabs({ modelValue: 'unknown' })
    await nextTick()
    expect(wrapper.findAll('[tabindex="0"][role="tab"]').map((tab) => tab.text())).toEqual(['Data'])
    wrapper.unmount()
  })

  it('reacts to a change of variant and size', async () => {
    const wrapper = mountTabs()
    await wrapper.setProps({ variant: 'pills', size: 'sm' })
    expect(wrapper.find('[role="tab"]').classes()).toEqual(
      expect.arrayContaining(['ui-tabs-trigger--pills', 'ui-tabs-trigger--sm']),
    )
    wrapper.unmount()
  })
})
