<template>
  <div class="ui-alert" :class="`ui-alert--${variant}`" role="alert">
    <div class="ui-alert-icon" aria-hidden="true">
      <svg v-if="variant === 'success'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
      <svg v-else-if="variant === 'danger'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
      <svg v-else-if="variant === 'warning'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    </div>
    <div class="ui-alert-body">
      <p v-if="title" class="ui-alert-title">{{ title }}</p>
      <slot />
    </div>
    <button v-if="dismissible" class="ui-alert-close" @click="$emit('dismiss')" aria-label="Close">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  variant?: 'info' | 'success' | 'warning' | 'danger'
  title?: string
  dismissible?: boolean
}>()
defineEmits(['dismiss'])
</script>

<style scoped>
@layer components {
  .ui-alert {
    font-family: var(--vf-font-sans);
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-lg);
    border: 1px solid transparent;
    border-left-width: 3px;
    font-size: var(--text-sm);
    border-radius:  var(--radius-lg) var(--radius-lg) ;
  }

  .ui-alert--info    { background: var(--color-info-light);    border-color: transparent; border-left-color: var(--color-info); }
  .ui-alert--success { background: var(--color-success-light); border-color: transparent; border-left-color: var(--color-success); }
  .ui-alert--warning { background: var(--color-warning-light); border-color: transparent; border-left-color: var(--color-warning); }
  .ui-alert--danger  { background: var(--color-error-light);   border-color: transparent; border-left-color: var(--color-error); }

  .ui-alert-icon {
    flex-shrink: 0;
    margin-top: 1px;
  }
  .ui-alert--info    .ui-alert-icon { color: var(--color-info); }
  .ui-alert--success .ui-alert-icon { color: var(--color-success); }
  .ui-alert--warning .ui-alert-icon { color: var(--color-warning); }
  .ui-alert--danger  .ui-alert-icon { color: var(--color-error); }

  .ui-alert-body {
    flex: 1;
    color: var(--color-text);
    line-height: 1.5;
  }

  .ui-alert-title {
    font-weight: 600;
    margin-bottom: 0.125rem;
    color: var(--color-text);
  }

  .ui-alert-close {
    color: var(--color-text-muted);
    border-radius: var(--radius-sm);
    transition: color var(--transition-ui), background-color var(--transition-ui);
    cursor: pointer;
    padding: 2px;
    margin-top: 1px;
  }
  .ui-alert-close:hover { color: var(--color-text); background: var(--color-surface-offset); }
}
</style>