<script setup lang="ts">
import { computed, inject } from 'vue'
import { panelId, tabId, tabsKey } from './types'

const props = withDefaults(
  defineProps<{
    value: string
    unmountOnHide?: boolean
  }>(),
  { unmountOnHide: true },
)

const tabs = inject(tabsKey)
if (!tabs) throw new Error('UiTabsContent must be used inside UiTabs')

const isActive = computed(() => tabs.activeTab === props.value)
</script>

<template>
  <div
    v-show="isActive"
    :id="panelId(tabs, value)"
    role="tabpanel"
    :aria-labelledby="tabId(tabs, value)"
    tabindex="0"
    class="ui-tabs-content"
  >
    <slot v-if="isActive || !unmountOnHide" />
  </div>
</template>

<style scoped>
@layer components {
  .ui-tabs-content {
    padding-top: 1rem;
    border-radius: var(--vf-radius-sm);
  }

  .ui-tabs-content:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: var(--vf-focus-offset);
  }
}
</style>
