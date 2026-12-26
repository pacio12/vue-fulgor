<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import type { TabsSize, TabsVariant } from './types'

interface TabsContext {
  id: string
  activeTab: string
  variant: TabsVariant
  size: TabsSize
  setActiveTab: (value: string) => void
  registerTrigger: (value: string, el: HTMLElement | null) => void
  getTrigger: (value: string) => HTMLElement | null
}

interface UiTabsProps {
  modelValue?: string
  defaultValue?: string
  variant?: TabsVariant
  size?: TabsSize
}

const props = withDefaults(defineProps<UiTabsProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  variant: 'line',
  size: 'md',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const internalValue = ref(props.defaultValue ?? props.modelValue ?? '')
const triggers = new Map<string, HTMLElement | null>()
const id = `ui-tabs-${Math.random().toString(36).slice(2, 9)}`

const activeTab = computed(() => {
  return props.modelValue !== undefined
    ? props.modelValue
    : internalValue.value
})

watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) {
      internalValue.value = value
    }
  }
)

function setActiveTab(value: string) {
  internalValue.value = value
  emit('update:modelValue', value)
}

function registerTrigger(value: string, el: HTMLElement | null) {
  triggers.set(value, el)
  if (props.modelValue === undefined && !internalValue.value && el && !el.hasAttribute('disabled')) {
    internalValue.value = value
  }
}

function getTrigger(value: string) {
  return triggers.get(value) ?? null
}

provide<TabsContext>('tabs', {
  id,
  get activeTab() {
    return activeTab.value
  },
  variant: props.variant,
  size: props.size,
  setActiveTab,
  registerTrigger,
  getTrigger,
})
</script>

<template>
  <div class="ui-tabs">
    <slot />
  </div>
</template>

<style scoped>
@layer components {
  .ui-tabs {
    font-family: var(--vf-font-sans);
    display: flex;
    flex-direction: column;
    width: 100%;
  }
}
</style>