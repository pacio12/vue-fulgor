<script setup lang="ts">
import { computed } from 'vue'

interface UiRadioProps {
  id?: string
  name: string
  value: string | number
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<UiRadioProps>(), {
  disabled: false,
})

const model = defineModel<string | number | null>()

const generatedId = `ui-radio-${Math.random().toString(36).slice(2, 9)}`
const inputId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint && !props.error) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  return ids.length ? ids.join(' ') : undefined
})

const isChecked = computed(() => model.value === props.value)
</script>

<template>
  <div
      class="ui-radio-wrap"
      :class="{
      'ui-radio-wrap--error': error,
      'ui-radio-wrap--disabled': disabled,
    }"
  >
    <label class="ui-radio">
      <span class="ui-radio__control">
        <input
            :id="inputId"
            v-model="model"
            class="ui-radio__input"
            type="radio"
            :name="name"
            :value="value"
            :disabled="disabled"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="describedBy"
        >

        <span class="ui-radio__circle" aria-hidden="true">
          <span v-if="isChecked" class="ui-radio__dot" />
        </span>
      </span>

      <span class="ui-radio__content">
        <span v-if="label" class="ui-radio__label">
          {{ label }}
        </span>

        <span
            v-if="hint && !error"
            :id="hintId"
            class="ui-radio__hint"
        >
          {{ hint }}
        </span>

        <span
            v-if="error"
            :id="errorId"
            class="ui-radio__error"
        >
          {{ error }}
        </span>
      </span>
    </label>
  </div>
</template>

<style scoped>
@layer components {
  .ui-radio-wrap {
    font-family: var(--vf-font-sans);
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .ui-radio {
    display: inline-flex;
    align-items: flex-start;
    gap: 0.75rem;
    cursor: pointer;
    user-select: none;
  }

  .ui-radio-wrap--disabled .ui-radio {
    cursor: not-allowed;
    opacity: 0.7;
  }

  .ui-radio__control {
    position: relative;
    flex-shrink: 0;
    margin-top: 0.125rem;
  }

  .ui-radio__input {
    position: absolute;
    inset: 0;
    width: 1.125rem;
    height: 1.125rem;
    opacity: 0;
    cursor: inherit;
  }

  .ui-radio__circle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.125rem;
    height: 1.125rem;
    border: 1px solid var(--color-border);
    border-radius: 9999px;
    background: var(--color-surface);
    transition:
        border-color var(--transition-ui),
        box-shadow var(--transition-ui),
        background-color var(--transition-ui);
  }

  .ui-radio__dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 9999px;
    background: var(--color-primary);
  }

  .ui-radio__input:checked + .ui-radio__circle {
    border-color: var(--color-primary);
  }

  .ui-radio__input:focus-visible + .ui-radio__circle {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 15%, transparent);
  }

  .ui-radio-wrap--error .ui-radio__input:not(:checked) + .ui-radio__circle {
    border-color: var(--color-error);
  }

  .ui-radio-wrap--error .ui-radio__input:focus-visible + .ui-radio__circle {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-error) 15%, transparent);
  }

  .ui-radio__content {
    display: inline-flex;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
  }

  .ui-radio__label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
    line-height: 1.4;
  }

  .ui-radio__hint {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.4;
  }

  .ui-radio__error {
    font-size: var(--text-xs);
    color: var(--color-error);
    line-height: 1.4;
  }
}
</style>