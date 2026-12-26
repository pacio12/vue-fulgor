<script setup lang="ts">
import { inject } from 'vue'
import type { DropdownContext, DropdownItemTone } from './types'

interface UiDropdownItemProps {
  disabled?: boolean
  tone?: DropdownItemTone
}

const props = withDefaults(defineProps<UiDropdownItemProps>(), {
  disabled: false,
  tone: 'default',
})

const emit = defineEmits<{
  (e: 'select'): void
}>()

const dropdown = inject<DropdownContext>('dropdown')

if (!dropdown) {
  throw new Error('UiDropdownItem must be used inside UiDropdown')
}

function onSelect() {
  if (props.disabled) return
  emit('select')
  dropdown?.setOpen(false)
  dropdown?.triggerRef?.focus()
}
</script>

<template>
  <button
    type="button"
    class="ui-dropdown-item"
    :class="[
      `ui-dropdown-item--${tone}`,
      { 'ui-dropdown-item--disabled': disabled }
    ]"
    role="menuitem"
    :disabled="disabled"
    @click="onSelect"
  >
    <slot />
  </button>
</template>

<style scoped>
@layer components {
  .ui-dropdown-item {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    min-height: 2.25rem;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    text-align: left;
    color: var(--color-text);
    background: transparent;
    border: none;
    cursor: pointer;
    transition:
      background-color var(--transition-ui),
      color var(--transition-ui);
  }

  .ui-dropdown-item:hover:not(.ui-dropdown-item--disabled) {
    background: var(--color-surface-offset);
  }

  .ui-dropdown-item--danger {
    color: var(--color-error);
  }

  .ui-dropdown-item--danger:hover:not(.ui-dropdown-item--disabled) {
    background: var(--color-error-hover);
    color: var( --color-gray-100);
  }

  .ui-dropdown-item--disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}
</style>