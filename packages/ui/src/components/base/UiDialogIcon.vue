<script setup lang="ts">
import type { IconName } from '../../icons'
import UiIcon from './UiIcon.vue'

// Internal: the round icon next to the title of confirm and message dialogs.
type DialogIconVariant = 'primary' | 'info' | 'success' | 'warning' | 'danger'

defineProps<{ variant: DialogIconVariant }>()

const icons: Record<DialogIconVariant, IconName> = {
  primary: 'circleAlert',
  info: 'info',
  success: 'circleCheck',
  warning: 'triangleAlert',
  danger: 'triangleAlert',
}
</script>

<template>
  <span class="ui-dialog-icon" :class="`ui-dialog-icon--${variant}`">
    <UiIcon :name="icons[variant]" :size="20" />
  </span>
</template>

<style scoped>
@layer components {
  .ui-dialog-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--vf-radius-full);
  }

  .ui-dialog-icon--primary { background: var(--vf-color-primary-soft); color: var(--vf-color-primary-text); }
  .ui-dialog-icon--info { background: var(--vf-color-info-soft); color: var(--vf-color-info-text); }
  .ui-dialog-icon--success { background: var(--vf-color-success-soft); color: var(--vf-color-success-text); }
  .ui-dialog-icon--warning { background: var(--vf-color-warning-soft); color: var(--vf-color-warning-text); }
  .ui-dialog-icon--danger { background: var(--vf-color-danger-soft); color: var(--vf-color-danger-text); }
}
</style>
