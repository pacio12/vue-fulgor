<script setup lang="ts">
import { computed, provide, ref, shallowReactive, useId } from 'vue'
import { tabsKey, type TabsSize, type TabsVariant } from './types'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    variant?: TabsVariant
    size?: TabsSize
  }>(),
  { variant: 'line', size: 'md' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const tabs = shallowReactive<{ value: string; disabled: boolean }[]>([])
const firstEnabled = computed(() => tabs.find((tab) => !tab.disabled)?.value)

const internalValue = ref(props.defaultValue)
const activeTab = computed(() => props.modelValue ?? internalValue.value ?? firstEnabled.value ?? '')

provide(tabsKey, {
  id: `ui-tabs-${useId()}`,
  get activeTab() {
    return activeTab.value
  },
  get focusableTab() {
    return tabs.some((tab) => tab.value === activeTab.value && !tab.disabled)
      ? activeTab.value
      : firstEnabled.value
  },
  get variant() {
    return props.variant
  },
  get size() {
    return props.size
  },
  setActiveTab(value) {
    internalValue.value = value
    emit('update:modelValue', value)
  },
  registerTab(tab) {
    tabs.push(tab)
    return () => {
      const index = tabs.indexOf(tab)
      if (index >= 0) tabs.splice(index, 1)
    }
  },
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
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    font-family: var(--vf-font-sans);
  }
}
</style>
