<script setup lang="ts">
import { inject } from 'vue'
import { dropdownKey } from './types'

const dropdown = inject(dropdownKey)
if (!dropdown) throw new Error('UiDropdownTrigger must be used inside UiDropdown')

const { triggerId, contentId, triggerRef, isOpen, open, close } = dropdown

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  open(event.key === 'ArrowUp' ? 'last' : 'first')
}
</script>

<template>
  <button
    :id="triggerId"
    ref="triggerRef"
    type="button"
    class="ui-dropdown-trigger"
    aria-haspopup="menu"
    :aria-expanded="isOpen"
    :aria-controls="isOpen ? contentId : undefined"
    @click="isOpen ? close() : open()"
    @keydown="onKeydown"
  >
    <slot />
  </button>
</template>

<style scoped>
@layer components {
  .ui-dropdown-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--vf-radius-sm);
    font-family: var(--vf-font-sans);
    cursor: pointer;
  }

  .ui-dropdown-trigger:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: var(--vf-focus-offset);
  }
}
</style>
