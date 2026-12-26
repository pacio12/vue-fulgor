<script setup lang="ts">
import { computed, inject } from 'vue'
import type { TabsContext } from './types'

interface UiTabsContentProps {
  value: string
  unmountOnHide?: boolean
}

const props = withDefaults(defineProps<UiTabsContentProps>(), {
  unmountOnHide: true,
})

const tabs = inject<TabsContext>('tabs')!
const isActive = computed(() => tabs.activeTab === props.value)
</script>

<template>
  <Transition name="ui-tab-panel" mode="out-in">
    <div
      v-show="isActive"
      :key="value"
      :id="`${tabs.id}-tabpanel-${value}`"
      role="tabpanel"
      :aria-labelledby="`${tabs.id}-tab-${value}`"
      tabindex="0"
      class="ui-tabs-content"
    >
      <slot v-if="isActive || !unmountOnHide" />
    </div>
  </Transition>
</template>

<style scoped>
@layer components {
  .ui-tabs-content {
    width: 100%;
    padding-top: var(--space-4);
  }

  .ui-tab-panel-enter-active,
  .ui-tab-panel-leave-active {
    transition:
      opacity 180ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-tab-panel-enter-from {
    opacity: 0;
    transform: translateY(6px);
  }

  .ui-tab-panel-leave-to {
    opacity: 0;
    transform: translateY(-4px);
  }
}
</style>