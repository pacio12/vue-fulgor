<script setup lang="ts">
import { computed } from 'vue'

interface UiSwitchProps {
  id?: string
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<UiSwitchProps>(), {
  disabled: false,
})

const model = defineModel<boolean>({ default: false })

const generatedId = `ui-switch-${Math.random().toString(36).slice(2, 9)}`
const inputId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint && !props.error) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  return ids.length ? ids.join(' ') : undefined
})
</script>

<template>
  <div
      class="ui-switch-wrap"
      :class="{
      'ui-switch-wrap--error': error,
      'ui-switch-wrap--disabled': disabled,
    }"
  >
    <label class="ui-switch">
      <span class="ui-switch__content">
        <span v-if="label" class="ui-switch__label">
          {{ label }}
        </span>

        <span
            v-if="hint && !error"
            :id="hintId"
            class="ui-switch__hint"
        >
          {{ hint }}
        </span>

        <span
            v-if="error"
            :id="errorId"
            class="ui-switch__error"
        >
          {{ error }}
        </span>
      </span>

      <span class="ui-switch__control">
        <input
            :id="inputId"
            v-model="model"
            class="ui-switch__input"
            type="checkbox"
            role="switch"
            :disabled="disabled"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="describedBy"
        >

        <span class="ui-switch__track" aria-hidden="true">
          <span class="ui-switch__thumb" />
        </span>
      </span>
    </label>
  </div>
</template>

<style scoped>
@layer components {
  .ui-switch-wrap {
    font-family: var(--vf-font-sans);
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .ui-switch {
    display: flex;
    align-items: flex-start;
    /*justify-content: space-between;*/
    gap: 0.875rem;
    cursor: pointer;
    user-select: none;
  }

  .ui-switch-wrap--disabled .ui-switch {
    cursor: not-allowed;
    opacity: 0.7;
  }

  .ui-switch__content {
    display: inline-flex;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
  }

  .ui-switch__label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
    line-height: 1.4;
  }

  .ui-switch__hint {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.4;
  }

  .ui-switch__error {
    font-size: var(--text-xs);
    color: var(--color-error);
    line-height: 1.4;
  }

  .ui-switch__control {
    position: relative;
    flex-shrink: 0;
    margin-top: 0.125rem;
  }

  .ui-switch__input {
    position: absolute;
    inset: 0;
    width: 2.75rem;
    height: 1.5rem;
    opacity: 0;
    cursor: inherit;
  }

  .ui-switch__track {
    display: inline-flex;
    align-items: center;
    width: 2.75rem;
    height: 1.5rem;
    padding: 0.125rem;
    border-radius: 9999px;
    background: var(--color-surface-offset);
    border: 1px solid var(--color-border);
    transition:
        background-color var(--transition-ui),
        border-color var(--transition-ui),
        box-shadow var(--transition-ui);
  }

  .ui-switch__thumb {
    width: 1.125rem;
    height: 1.125rem;
    border-radius: 9999px;
    background: var(--color-surface);
    box-shadow: var(--shadow-sm);
    transition:
        transform var(--transition-ui),
        background-color var(--transition-ui);
  }

  .ui-switch__input:checked + .ui-switch__track {
    background: color-mix(in oklch, var(--color-primary) 75%, white);
    border-color: var(--color-primary);
  }

  .ui-switch__input:checked + .ui-switch__track .ui-switch__thumb {
    transform: translateX(1.25rem);
    background: var(--color-bg-fg);
  }

  .ui-switch__input:focus-visible + .ui-switch__track {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 15%, transparent);
  }

  .ui-switch-wrap--error .ui-switch__input:not(:checked) + .ui-switch__track {
    border-color: var(--color-error);
  }

  .ui-switch-wrap--error .ui-switch__input:focus-visible + .ui-switch__track {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-error) 15%, transparent);
  }
}
</style>