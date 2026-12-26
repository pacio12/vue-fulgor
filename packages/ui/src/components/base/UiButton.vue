<script setup lang="ts">
import type { IconName } from '../../icons'
import UiIcon from './UiIcon.vue'

interface UiButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'success' | 'info' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  /** Takes the full width of the container. */
  block?: boolean
  disabled?: boolean
  loading?: boolean
  /** Without a label in the slot the button is square: pass `aria-label`. */
  icon?: IconName
}

withDefaults(defineProps<UiButtonProps>(), { variant: 'primary', size: 'md' })
</script>

<template>
  <button
    type="button"
    class="ui-btn"
    :class="[
      `ui-btn--${variant}`,
      `ui-btn--${size}`,
      { 'ui-btn--block': block, 'ui-btn--icon-only': !$slots.default },
    ]"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="ui-btn__spinner" aria-hidden="true" />
    <UiIcon v-else-if="icon" :name="icon" :size="size === 'lg' ? 18 : 16" />
    <slot />
  </button>
</template>

<style scoped>
@layer components {
  .ui-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: fit-content;
    border: 1px solid transparent;
    border-radius: var(--vf-radius-md);
    font-family: var(--vf-font-sans);
    font-weight: var(--vf-font-weight-medium);
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--vf-duration-fast) var(--vf-ease),
      border-color var(--vf-duration-fast) var(--vf-ease),
      color var(--vf-duration-fast) var(--vf-ease);
  }

  .ui-btn:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: var(--vf-focus-offset);
  }

  .ui-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Sizes */
  .ui-btn--sm {
    gap: 0.375rem;
    min-height: var(--vf-control-height-sm);
    padding-inline: 0.625rem;
    font-size: var(--vf-text-sm);
  }

  .ui-btn--md {
    gap: 0.5rem;
    min-height: var(--vf-control-height-md);
    padding-inline: 0.875rem;
    font-size: var(--vf-text-md);
  }

  .ui-btn--lg {
    gap: 0.5rem;
    min-height: var(--vf-control-height-lg);
    padding-inline: 1.25rem;
    font-size: var(--vf-text-lg);
  }

  .ui-btn--icon-only { padding-inline: 0; }
  .ui-btn--icon-only.ui-btn--sm { width: var(--vf-control-height-sm); }
  .ui-btn--icon-only.ui-btn--md { width: var(--vf-control-height-md); }
  .ui-btn--icon-only.ui-btn--lg { width: var(--vf-control-height-lg); }

  .ui-btn--block { width: 100%; }

  /* Variants */
  .ui-btn--primary { background: var(--vf-color-primary); color: var(--vf-color-on-primary); }
  .ui-btn--primary:hover:not(:disabled) { background: var(--vf-color-primary-hover); }

  .ui-btn--secondary {
    border-color: var(--vf-color-border-control);
    background: var(--vf-color-surface);
    color: var(--vf-color-text);
  }
  .ui-btn--secondary:hover:not(:disabled) { background: var(--vf-color-surface-muted); }

  .ui-btn--ghost { background: transparent; color: var(--vf-color-text-muted); }
  .ui-btn--ghost:hover:not(:disabled) {
    background: var(--vf-color-surface-muted);
    color: var(--vf-color-text);
  }

  .ui-btn--success { background: var(--vf-color-success); color: var(--vf-color-on-success); }
  .ui-btn--success:hover:not(:disabled) { background: var(--vf-color-success-hover); }

  .ui-btn--warning { background: var(--vf-color-warning); color: var(--vf-color-on-warning); }
  .ui-btn--warning:hover:not(:disabled) { background: var(--vf-color-warning-hover); }

  .ui-btn--danger { background: var(--vf-color-danger); color: var(--vf-color-on-danger); }
  .ui-btn--danger:hover:not(:disabled) { background: var(--vf-color-danger-hover); }

  .ui-btn--info { background: var(--vf-color-info); color: var(--vf-color-on-info); }
  .ui-btn--info:hover:not(:disabled) { background: var(--vf-color-info-hover); }

  .ui-btn__spinner {
    width: 1em;
    height: 1em;
    border: 2px solid currentColor;
    border-top-color: transparent;
    border-radius: var(--vf-radius-full);
    animation: ui-btn-spin 0.7s linear infinite;
  }

  @keyframes ui-btn-spin {
    to { transform: rotate(360deg); }
  }
}
</style>
