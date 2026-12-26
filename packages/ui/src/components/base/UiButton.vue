<template>
  <button
      class="ui-btn"
      :class="[`ui-btn--${variant}`, `ui-btn--${size}`, { 'ui-btn--loading': loading }]"
      :disabled="disabled || loading"
      v-bind="$attrs"
  >
    <span v-if="loading" class="ui-btn-spinner" aria-hidden="true"></span>
    <UiIcon v-if="icon" :name="icon"></UiIcon>
    <slot />
  </button>
</template>

<script setup lang="ts">
import type {IconName} from "../../icons";
import UiIcon from "./UiIcon.vue";

type UiButtonProps = {
  variant?: 'primary' | 'secondary' | 'ghost' | 'success' | 'info' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'block'
  disabled?: boolean
  loading?: boolean
  icon?: IconName
}

withDefaults(defineProps<UiButtonProps>(), { variant: 'primary', size: 'md' })
</script>

<style scoped>
@layer components {
  .ui-btn {
    font-family: var(--vf-font-sans);
    display: inline-flex; align-items: center; justify-content: center;
    gap: 0.375rem; font-weight: 500; border-radius: var(--radius);
    transition: background-color var(--transition-ui), box-shadow var(--transition-ui), opacity var(--transition-ui), border-color var(--transition-ui);
    cursor: pointer; border: 1px solid transparent; width: fit-content;
    letter-spacing: -0.01em; white-space: nowrap;
  }
  .ui-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .ui-btn:active:not(:disabled) { opacity: 0.9; transform: translateY(0.5px); }

  /* Sizes */
  .ui-btn--sm    { padding: 0.3rem 0.65rem;  font-size: var(--text-xs);   min-height: 2rem; }
  .ui-btn--md    { padding: 0.45rem 0.875rem; font-size: var(--text-sm);  min-height: 2.25rem; }
  .ui-btn--lg    { padding: 0.6rem 1.25rem;  font-size: var(--text-base); min-height: 2.75rem; }
  .ui-btn--block { padding: 0.6rem 1.25rem;  font-size: var(--text-base); min-height: 2.75rem; width: 100%; }

  /* Primary */
  .ui-btn--primary {
    background: var(--color-primary);
    color: var(--color-primary-fg);
    border-color: var(--color-primary);
    box-shadow: 0 1px 2px color-mix(in oklch, var(--color-primary) 40%, transparent);
  }
  .ui-btn--primary:hover:not(:disabled) {
    background: var(--color-primary-hover);
    border-color: var(--color-primary-hover);
    box-shadow: 0 2px 6px color-mix(in oklch, var(--color-primary) 35%, transparent);
  }

  /* Secondary */
  .ui-btn--secondary {
    background: var(--color-secondary);
    color: var(--color-primary-fg);
    border-color: var(--color-border);
    box-shadow: var(--shadow-sm);
  }
  .ui-btn--secondary:hover:not(:disabled) {
    background: var(--color-secondary-hover);
    border-color: var(--color-surface-offset-2);
  }

  /* Ghost */
  .ui-btn--ghost {
    background: transparent;
    color: var(--color-text-muted);
    border-color: transparent;
  }
  .ui-btn--ghost:hover:not(:disabled) {
    background: var(--color-surface-offset);
    color: var(--color-text);
  }

  /* Semantic */
  .ui-btn--success {
    background: var(--color-success-light);
    color: var(--color-success);
    border-color: color-mix(in oklch, var(--color-success) 20%, transparent);
  }
  .ui-btn--success:hover:not(:disabled) {
    background: color-mix(in oklch, var(--color-success-light) 70%, var(--color-success));
  }

  .ui-btn--warning {
    background: var(--color-warning-light);
    color: color-mix(in oklch, var(--color-warning) 85%, black);
    border-color: color-mix(in oklch, var(--color-warning) 20%, transparent);
  }
  .ui-btn--warning:hover:not(:disabled) {
    background: color-mix(in oklch, var(--color-warning-light) 70%, var(--color-warning));
  }

  .ui-btn--info {
    background: var(--color-info-light);
    color: var(--color-info);
    border-color: color-mix(in oklch, var(--color-info) 20%, transparent);
  }
  .ui-btn--info:hover:not(:disabled) {
    background: color-mix(in oklch, var(--color-info-light) 70%, var(--color-info));
  }

  .ui-btn--danger {
    background: var(--color-error-light);
    color: var(--color-error);
    border-color: color-mix(in oklch, var(--color-error) 20%, transparent);
  }
  .ui-btn--danger:hover:not(:disabled) {
    background: color-mix(in oklch, var(--color-error-light) 70%, var(--color-error));
  }

  /* Spinner */
  .ui-btn-spinner {
    width: 13px; height: 13px; border: 1.5px solid currentColor;
    border-top-color: transparent; border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
}
</style>