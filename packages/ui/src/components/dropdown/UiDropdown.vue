<script setup lang="ts">
import { computed, provide, ref, useId } from 'vue'
import { dropdownKey } from './types'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    defaultOpen?: boolean
  }>(),
  // Without this a missing model would be `false`, that is a controlled closed menu.
  { modelValue: undefined },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const internalOpen = ref(props.defaultOpen)
const isOpen = computed(() => props.modelValue ?? internalOpen.value)
const triggerRef = ref<HTMLElement | null>(null)
const id = `ui-dropdown-${useId()}`
let initialFocus: 'first' | 'last' = 'first'

function setOpen(value: boolean) {
  if (value === isOpen.value) return
  internalOpen.value = value
  emit('update:modelValue', value)
}

provide(dropdownKey, {
  isOpen,
  triggerId: `${id}-trigger`,
  contentId: `${id}-content`,
  triggerRef,
  open(focus = 'first') {
    initialFocus = focus
    setOpen(true)
  },
  close: () => setOpen(false),
  initialFocus: () => initialFocus,
})
</script>

<template>
  <div class="ui-dropdown">
    <slot />
  </div>
</template>

<style scoped>
@layer components {
  .ui-dropdown { display: inline-flex; }
}
</style>
