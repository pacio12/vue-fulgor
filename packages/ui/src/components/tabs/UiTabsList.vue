<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { TabsContext } from './types'

const tabs = inject<TabsContext>('tabs')!

const listRef = ref<HTMLElement | null>(null)
const indicatorStyle = ref({
  width: '0px',
  transform: 'translateX(0px)',
  opacity: '0',
})

const showIndicator = computed(() => !!tabs.activeTab)

async function updateIndicator() {
  await nextTick()

  const listEl = listRef.value
  const activeTrigger = tabs.getTrigger(tabs.activeTab)

  if (!listEl || !activeTrigger) {
    indicatorStyle.value = {
      width: '0px',
      transform: 'translateX(0px)',
      opacity: '0',
    }
    return
  }

  const listRect = listEl.getBoundingClientRect()
  const triggerRect = activeTrigger.getBoundingClientRect()
  const offsetLeft = triggerRect.left - listRect.left

  indicatorStyle.value = {
    width: `${triggerRect.width}px`,
    transform: `translateX(${offsetLeft}px)`,
    opacity: '1',
  }
}

watch(
  () => tabs.activeTab,
  () => {
    updateIndicator()
  },
  { immediate: true }
)

onMounted(() => {
  updateIndicator()
  window.addEventListener('resize', updateIndicator)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateIndicator)
})
</script>

<template>
  <div
    ref="listRef"
    class="ui-tabs-list"
    :class="`ui-tabs-list--${tabs.variant}`"
    role="tablist"
    aria-orientation="horizontal"
  >
    <div
      v-if="showIndicator"
      class="ui-tabs-list__indicator"
      :class="`ui-tabs-list__indicator--${tabs.variant}`"
      :style="indicatorStyle"
      aria-hidden="true"
    />
    <slot />
  </div>
</template>

<style scoped>
@layer components {
  .ui-tabs-list {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: 100%;
    overflow-x:auto;
  }

  .ui-tabs-list--line {
    gap: 0;
    border-bottom: 1px solid var(--color-border);
  }

  .ui-tabs-list--pills {
    gap: var(--space-1);
    padding: var(--space-1);
    background: var(--color-surface-offset);
    border-radius: var(--radius-lg);
    width: fit-content;
  }

  .ui-tabs-list__indicator {
    position: absolute;
    left: 0;
    pointer-events: none;
    transition:
      transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
      width 220ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 180ms ease;
  }

  .ui-tabs-list__indicator--line {
    bottom: -1px;
    height: 2px;
    background: var(--color-primary);
    border-radius: 999px;
  }

  .ui-tabs-list__indicator--pills {
    top: var(--space-1);
    bottom: var(--space-1);
    background: var(--color-surface);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-sm);
  }
}
</style>