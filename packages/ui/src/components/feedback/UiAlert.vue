<script setup lang="ts">
import type { IconName } from '../../icons'
import UiIcon from '../base/UiIcon.vue'

type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

withDefaults(
  defineProps<{
    variant?: AlertVariant
    title?: string
    dismissible?: boolean
    /** Accessible name of the close button. */
    closeLabel?: string
  }>(),
  { variant: 'info', closeLabel: 'Close' },
)

defineEmits<{ (e: 'dismiss'): void }>()

// `role="alert"` interrupts screen readers: it is only for errors.
const icons: Record<AlertVariant, IconName> = {
  info: 'info',
  success: 'circleCheck',
  warning: 'triangleAlert',
  danger: 'circleAlert',
}
</script>

<template>
  <div class="ui-alert" :class="`ui-alert--${variant}`" :role="variant === 'danger' ? 'alert' : undefined">
    <UiIcon class="ui-alert__icon" :name="icons[variant]" />

    <div class="ui-alert__body">
      <p v-if="title" class="ui-alert__title">{{ title }}</p>
      <slot />
    </div>

    <button
      v-if="dismissible"
      type="button"
      class="ui-alert__close"
      :aria-label="closeLabel"
      @click="$emit('dismiss')"
    >
      <UiIcon name="x" :size="16" />
    </button>
  </div>
</template>

<style scoped>
@layer components {
  .ui-alert {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: var(--vf-radius-md);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
    font-size: var(--vf-text-md);
    line-height: 1.5;
  }

  .ui-alert--info { background: var(--vf-color-info-soft); }
  .ui-alert--success { background: var(--vf-color-success-soft); }
  .ui-alert--warning { background: var(--vf-color-warning-soft); }
  .ui-alert--danger { background: var(--vf-color-danger-soft); }

  .ui-alert__icon { margin-top: 0.125rem; }
  .ui-alert--info .ui-alert__icon { color: var(--vf-color-info-text); }
  .ui-alert--success .ui-alert__icon { color: var(--vf-color-success-text); }
  .ui-alert--warning .ui-alert__icon { color: var(--vf-color-warning-text); }
  .ui-alert--danger .ui-alert__icon { color: var(--vf-color-danger-text); }

  .ui-alert__body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .ui-alert__title { font-weight: var(--vf-font-weight-semibold); }

  .ui-alert__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: var(--vf-radius-sm);
    cursor: pointer;
  }

  .ui-alert__close:hover { background: color-mix(in srgb, currentColor 12%, transparent); }

  .ui-alert__close:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: 0;
  }
}
</style>
