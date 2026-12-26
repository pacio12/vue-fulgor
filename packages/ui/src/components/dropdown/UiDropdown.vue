<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import type { DropdownContext } from './types'

interface UiDropdownProps {
  modelValue?: boolean
  defaultOpen?: boolean
}

const props = withDefaults(defineProps<UiDropdownProps>(), {
  modelValue: undefined,
  defaultOpen: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const internalOpen = ref(props.defaultOpen)
const triggerRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)

const open = computed(() => {
  return props.modelValue !== undefined
    ? props.modelValue
    : internalOpen.value
})

watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) {
      internalOpen.value = value
    }
  }
)

function setOpen(value: boolean) {
  internalOpen.value = value
  emit('update:modelValue', value)
}

function toggle() {
  setOpen(!open.value)
}

const triggerId = `ui-dropdown-trigger-${Math.random().toString(36).slice(2, 9)}`
const contentId = `ui-dropdown-content-${Math.random().toString(36).slice(2, 9)}`

provide<DropdownContext>('dropdown', {
  get open() {
    return open
  },
  triggerId,
  contentId,
  setOpen,
  toggle,
  get triggerRef() {
    return triggerRef.value
  },
  setTriggerRef: (el) => {
    triggerRef.value = el
  },
  get contentRef() {
    return contentRef.value
  },
  setContentRef: (el) => {
    contentRef.value = el
  },
})
</script>

<template>
  <div class="ui-dropdown">
    <slot />
  </div>
</template>

<style scoped>
@layer components {
  .ui-dropdown {
    position: relative;
    display: inline-flex;
  }
}
</style>