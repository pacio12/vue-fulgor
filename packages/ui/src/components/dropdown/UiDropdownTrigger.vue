<script setup lang="ts">
import { inject, nextTick, ref, watchEffect } from 'vue'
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

async function onKeydown(event: KeyboardEvent) {
  if (!dropdown) return
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  if (dropdown.open.value) return

  dropdown.toggle()
  await nextTick()
  await nextTick()
  const items = document
    .getElementById(dropdown.contentId)
    ?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
  const target = event.key === 'ArrowUp' ? items?.[items.length - 1] : items?.[0]
  target?.focus()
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
    @keydown="onKeydown"
  >
    <slot />
  </button>
</template>

<style scoped>
@layer components {
  .ui-dropdown-trigger {
    font-family: var(--vf-font-sans);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: 0;
  }

  .ui-dropdown-trigger:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 3px;
    border-radius: var(--radius-sm);
  }
}
</style>
