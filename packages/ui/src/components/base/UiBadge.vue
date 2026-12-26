<template>
  <span class="ui-badge" :class="`ui-badge--${variant}`">
    <slot />
  </span>
</template>

<script setup lang="ts">
defineProps<{
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'danger'
}>()
</script>

<style scoped>
@layer components {
  .ui-badge {
    font-family: var(--vf-font-sans);
    display: inline-flex; align-items: center;
    padding: 2px 0.5rem; border-radius: var(--radius-xl);
    font-size: var(--text-xs); font-weight: 600; white-space: nowrap;
  }
  .ui-badge--primary   { background: var(--color-primary-light);   color: var(--color-primary); }
  .ui-badge--secondary { background: var(--color-secondary-light); color: var(--color-secondary); }
  .ui-badge--success   { background: var(--color-success-light);   color: var(--color-success); }
  .ui-badge--warning   { background: var(--color-warning-light);   color: var(--color-warning); }
  .ui-badge--danger     { background: var(--color-error-light);     color: var(--color-error); }
  .ui-badge--info      { background: var(--color-info-light);      color: var(--color-info); }
  .ui-badge--neutral   { background: var(--color-surface-offset);  color: var(--color-text-muted); }
}
</style>