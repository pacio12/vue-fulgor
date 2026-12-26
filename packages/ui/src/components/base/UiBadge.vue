<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'
  }>(),
  { variant: 'neutral' },
)
</script>

<template>
  <span class="ui-badge" :class="`ui-badge--${variant}`">
    <slot />
  </span>
</template>

<style scoped>
@layer components {
  .ui-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.125rem 0.5625rem;
    border-radius: var(--vf-radius-full);
    font-family: var(--vf-font-sans);
    font-size: var(--vf-text-xs);
    font-weight: var(--vf-font-weight-semibold);
    line-height: 1.45;
    white-space: nowrap;
  }

  .ui-badge--primary { background: var(--vf-color-primary-soft); color: var(--vf-color-primary-text); }
  .ui-badge--neutral { background: var(--vf-color-surface-muted); color: var(--vf-color-text-muted); }
  .ui-badge--success { background: var(--vf-color-success-soft); color: var(--vf-color-success-text); }
  .ui-badge--warning { background: var(--vf-color-warning-soft); color: var(--vf-color-warning-text); }
  .ui-badge--danger { background: var(--vf-color-danger-soft); color: var(--vf-color-danger-text); }
  .ui-badge--info { background: var(--vf-color-info-soft); color: var(--vf-color-info-text); }
}
</style>
