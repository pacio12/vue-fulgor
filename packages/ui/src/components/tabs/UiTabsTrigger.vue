<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import type { TabsContext } from './types'

interface UiTabsTriggerProps {
  value: string
  disabled?: boolean
}

const props = withDefaults(defineProps<UiTabsTriggerProps>(), {
  disabled: false,
})

const tabs = inject<TabsContext>('tabs')!
const triggerRef = ref<HTMLElement | null>(null)

const isActive = computed(() => tabs.activeTab === props.value)

function onKeydown(event: KeyboardEvent) {
  const triggers = Array.from(
    event.currentTarget instanceof HTMLElement
      ? event.currentTarget
          .closest('[role="tablist"]')
          ?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? []
      : [],
  )
  const currentIndex = triggers.indexOf(event.currentTarget as HTMLButtonElement)
  if (currentIndex < 0 || !triggers.length) return

  let nextIndex: number | undefined
  switch (event.key) {
    case 'ArrowRight':
      nextIndex = (currentIndex + 1) % triggers.length
      break
    case 'ArrowLeft':
      nextIndex = (currentIndex - 1 + triggers.length) % triggers.length
      break
    case 'Home':
      nextIndex = 0
      break
    case 'End':
      nextIndex = triggers.length - 1
      break
    default:
      return
  }

  event.preventDefault()
  const nextTrigger = triggers[nextIndex]
  nextTrigger?.focus()
  const value = nextTrigger?.dataset.tabValue
  if (value !== undefined) tabs.setActiveTab(value)
}

onMounted(() => {
  tabs.registerTrigger(props.value, triggerRef.value)
})

watch(triggerRef, (el) => {
  tabs.registerTrigger(props.value, el)
})
</script>

<template>
  <button
    ref="triggerRef"
    type="button"
    role="tab"
    :aria-selected="isActive"
    :tabindex="isActive ? 0 : -1"
    :aria-controls="`${tabs.id}-tabpanel-${value}`"
    :id="`${tabs.id}-tab-${value}`"
    :data-tab-value="value"
    :disabled="disabled"
    class="ui-tabs-trigger"
    :class="[
      `ui-tabs-trigger--${tabs.variant}`,
      `ui-tabs-trigger--${tabs.size}`,
      {
        'ui-tabs-trigger--active': isActive,
        'ui-tabs-trigger--disabled': disabled,
      }
    ]"
    @click="!disabled && tabs.setActiveTab(value)"
    @keydown="onKeydown"
  >
    <span class="ui-tabs-trigger__inner">
      <slot />
    </span>
  </button>
</template>

<style scoped>
@layer components {
  .ui-tabs-trigger {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    white-space: nowrap;
    font-weight: 500;
    cursor: pointer;
    border: none;
    background: none;
    color: var(--color-text-muted);
    transition:
      color 180ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 180ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-tabs-trigger__inner {
    transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-tabs-trigger:hover:not(.ui-tabs-trigger--disabled) .ui-tabs-trigger__inner {
    transform: translateY(-1px);
  }

  .ui-tabs-trigger:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
    border-radius: var(--radius-sm);
  }

  .ui-tabs-trigger--disabled {
    opacity: 0.45;
    cursor: not-allowed;
    pointer-events: none;
  }

  .ui-tabs-trigger--sm {
    font-size: var(--text-xs);
    padding: var(--space-1) var(--space-3);
  }

  .ui-tabs-trigger--md {
    font-size: var(--text-sm);
    padding: var(--space-2) var(--space-4);
  }

  .ui-tabs-trigger--line {
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    padding-bottom: calc(var(--space-2) + 2px);
  }

  .ui-tabs-trigger--line:hover:not(.ui-tabs-trigger--disabled) {
    color: var(--color-text);
  }

  .ui-tabs-trigger--line.ui-tabs-trigger--active {
    color: var(--color-primary);
  }

  .ui-tabs-trigger--pills {
    border-radius: var(--radius-md);
  }

  .ui-tabs-trigger--pills:hover:not(.ui-tabs-trigger--disabled) {
    color: var(--color-text);
  }

  .ui-tabs-trigger--pills.ui-tabs-trigger--active {
    color: var(--color-text);
  }
}
</style>