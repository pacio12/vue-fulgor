<script setup lang="ts">
import { inject } from 'vue'
import { dropdownKey, type DropdownItemVariant } from './types'

withDefaults(
  defineProps<{
    disabled?: boolean
    variant?: DropdownItemVariant
  }>(),
  { variant: 'default' },
)

const emit = defineEmits<{ (e: 'select'): void }>()

const dropdown = inject(dropdownKey)
if (!dropdown) throw new Error('UiDropdownItem must be used inside UiDropdown')

const { triggerRef, close } = dropdown

function onClick() {
  // First, so that a dialog opened by the action gives the focus back to the trigger.
  triggerRef.value?.focus()
  close()
  emit('select')
}
</script>

<template>
  <button
    type="button"
    class="ui-dropdown-item"
    :class="`ui-dropdown-item--${variant}`"
    role="menuitem"
    tabindex="-1"
    :disabled="disabled"
    @click="onClick"
  >
    <slot />
  </button>
</template>

<style scoped>
@layer components {
  .ui-dropdown-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    min-height: var(--vf-control-height-md);
    padding: 0.25rem 0.625rem;
    border-radius: var(--vf-radius-sm);
    text-align: left;
    cursor: pointer;
  }

  .ui-dropdown-item:hover:not(:disabled) { background: var(--vf-color-surface-muted); }

  .ui-dropdown-item:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: calc(-1 * var(--vf-focus-width));
    background: var(--vf-color-surface-muted);
  }

  .ui-dropdown-item--danger { color: var(--vf-color-danger-text); }

  .ui-dropdown-item--danger:hover:not(:disabled),
  .ui-dropdown-item--danger:focus-visible { background: var(--vf-color-danger-soft); }

  .ui-dropdown-item:disabled { opacity: 0.5; cursor: not-allowed; }
}
</style>
