<script setup lang="ts">
import { inject, ref, watchEffect } from 'vue'
import type { DropdownContext } from './types'

const dropdown = inject<DropdownContext>('dropdown')

if (!dropdown) {
  throw new Error('UiDropdownTrigger must be used inside UiDropdown')
}

const triggerRef = ref<HTMLElement | null>(null)

watchEffect(() => {
  dropdown.setTriggerRef(triggerRef.value)
})

function onClick() {
  dropdown?.toggle()
}
</script>

<template>
  <button
    :id="dropdown.triggerId"
    ref="triggerRef"
    type="button"
    class="ui-dropdown-trigger"
    :aria-expanded="dropdown.open.value"
    :aria-controls="dropdown.contentId"
    aria-haspopup="menu"
    @click="onClick"
  >
    <slot />
  </button>
</template>

<style scoped>
.ui-dropdown-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  padding: 0;
}
</style>