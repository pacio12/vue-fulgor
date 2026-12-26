<script setup lang="ts">
import { computed, inject, onBeforeUnmount, shallowReactive, watchEffect } from 'vue'
import { panelId, tabId, tabsKey } from './types'

const props = defineProps<{
  value: string
  disabled?: boolean
}>()

const tabs = inject(tabsKey)
if (!tabs) throw new Error('UiTabsTrigger must be used inside UiTabs')

const tab = shallowReactive({ value: props.value, disabled: props.disabled })
watchEffect(() => {
  tab.value = props.value
  tab.disabled = props.disabled
})
onBeforeUnmount(tabs.registerTab(tab))

const isActive = computed(() => tabs.activeTab === props.value)
</script>

<template>
  <button
    :id="tabId(tabs, value)"
    type="button"
    role="tab"
    class="ui-tabs-trigger"
    :class="[
      `ui-tabs-trigger--${tabs.variant}`,
      `ui-tabs-trigger--${tabs.size}`,
      { 'ui-tabs-trigger--active': isActive },
    ]"
    :aria-selected="isActive"
    :aria-controls="panelId(tabs, value)"
    :tabindex="tabs.focusableTab === value ? 0 : -1"
    :data-value="value"
    :disabled="disabled"
    @click="tabs.setActiveTab(value)"
  >
    <slot />
  </button>
</template>

<style scoped>
@layer components {
  .ui-tabs-trigger {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    gap: 0.5rem;
    border-radius: var(--vf-radius-sm);
    color: var(--vf-color-text-muted);
    font-weight: var(--vf-font-weight-medium);
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--vf-duration-fast) var(--vf-ease),
      box-shadow var(--vf-duration-fast) var(--vf-ease),
      color var(--vf-duration-fast) var(--vf-ease);
  }

  .ui-tabs-trigger--sm {
    min-height: var(--vf-control-height-sm);
    padding-inline: 0.625rem;
    font-size: var(--vf-text-sm);
  }

  .ui-tabs-trigger--md {
    min-height: var(--vf-control-height-md);
    padding-inline: 0.875rem;
    font-size: var(--vf-text-md);
  }

  .ui-tabs-trigger:hover:not(:disabled) { color: var(--vf-color-text); }

  /* Inside, because the list clips what goes out of it */
  .ui-tabs-trigger:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: calc(-1 * var(--vf-focus-width));
  }

  .ui-tabs-trigger:disabled { opacity: 0.5; cursor: not-allowed; }

  .ui-tabs-trigger--line { border-radius: var(--vf-radius-sm) var(--vf-radius-sm) 0 0; }

  .ui-tabs-trigger--line.ui-tabs-trigger--active,
  .ui-tabs-trigger--line.ui-tabs-trigger--active:hover {
    box-shadow: inset 0 -2px var(--vf-color-primary);
    color: var(--vf-color-primary-text);
  }

  .ui-tabs-trigger--pills.ui-tabs-trigger--active {
    background: var(--vf-color-surface);
    box-shadow: 0 0 0 1px var(--vf-color-border);
    color: var(--vf-color-text);
  }

  @media (forced-colors: active) {
    .ui-tabs-trigger--active { text-decoration: underline; }
  }
}
</style>
