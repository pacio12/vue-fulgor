<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import UiIcon from '../base/UiIcon.vue'

defineOptions({
  inheritAttrs: false,
})

interface UiInputProps {
  id?: string
  label?: string
  modelValue?: string | number
  hint?: string
  error?: string
  success?: string
  type?: 'text' | 'password' | 'number' | 'email' | 'date' | 'url' | 'tel'
}

const props = withDefaults(defineProps<UiInputProps>(), {
  type: 'text',
})

const model = defineModel<string | number>()
const attrs = useAttrs()

const generatedId = `ui-input-${Math.random().toString(36).slice(2, 9)}`

const inputId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)
const successId = computed(() => `${inputId.value}-success`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint && !props.error && !props.success) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  if (props.success && !props.error) ids.push(successId.value)
  return ids.length ? ids.join(' ') : undefined
})
</script>

<template>
  <div
    class="ui-input-wrap"
    :class="{
      'ui-input-wrap--error': error,
      'ui-input-wrap--success': success && !error,
    }"
  >
    <label v-if="label" :for="inputId" class="ui-label">
      {{ label }}
    </label>

    <!-- Outer wrapper containing the prepend, inner, and append elements. -->
    <div class="ui-input-group">

      <div v-if="$slots.prepend" class="ui-input-prepend">
        <slot name="prepend" />
      </div>

      <div
        class="ui-input-inner"
        :class="{
          'ui-input-inner--prepended': $slots.prepend,
          'ui-input-inner--appended': $slots.append,
        }"
      >
        <span v-if="$slots.prefix" class="ui-input-prefix">
          <slot name="prefix" />
        </span>

        <input
          :id="inputId"
          v-model="model"
          class="ui-input"
          :type="type"
          :aria-invalid="error ? 'true' : undefined"
          :aria-describedby="describedBy"
          v-bind="attrs"
        />

        <span v-if="$slots.suffix" class="ui-input-suffix">
          <slot name="suffix" />
        </span>
      </div>

      <div v-if="$slots.append" class="ui-input-append">
        <slot name="append" />
      </div>

    </div>

    <p
      v-if="hint && !error && !success"
      :id="hintId"
      class="ui-hint"
    >
      {{ hint }}
    </p>

    <div v-if="error" :id="errorId" class="ui-error-wrap">
      <UiIcon name="circleAlert" :size="18" class="ui-error-icon" />
      <p class="ui-error">{{ error }}</p>
    </div>

    <div v-if="success && !error" :id="successId" class="ui-success-wrap">
      <UiIcon name="circleCheck" :size="18" class="ui-success-icon" />
      <p class="ui-success">{{ success }}</p>
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-input-wrap {
    font-family: var(--vf-font-sans);
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .ui-label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  /* === outer group === */
  .ui-input-group {
    display: flex;
    align-items: stretch;
  }

  /* === prepend / append === */
  .ui-input-prepend,
  .ui-input-append {
    display: inline-flex;
    align-items: center;
    padding: 0 0.75rem;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    background: var(--color-surface-offset);
    border: 1px solid var(--color-border);
    white-space: nowrap;
    transition:
      border-color var(--transition-ui),
      background-color var(--transition-ui);
  }

  .ui-input-prepend {
    border-right: none;
    border-radius: var(--radius) 0 0 var(--radius);
  }

  .ui-input-append {
    border-left: none;
    border-radius: 0 var(--radius) var(--radius) 0;
  }

  /* === inner: manage border radii when prepend/append elements are present === */
  .ui-input-inner {
    flex: 1;
    display: flex;
    align-items: center;
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: var(--color-bg-input);
    transition:
      border-color var(--transition-ui),
      box-shadow var(--transition-ui),
      background-color var(--transition-ui);
    overflow: hidden;
  }

  .ui-input-inner--prepended {
    border-radius: 0 var(--radius) var(--radius) 0;
  }

  .ui-input-inner--appended {
    border-radius: var(--radius) 0 0 var(--radius);
  }

  .ui-input-inner--prepended.ui-input-inner--appended {
    border-radius: 0;
  }

  .ui-input-inner:focus-within {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 15%, transparent);
    /* Keep the focus ring visible in front of prepend/append elements. */
    z-index: 1;
    position: relative;
  }

  /* === error state === */
  .ui-input-wrap--error .ui-input-inner {
    border-color: var(--color-error);
  }

  .ui-input-wrap--error .ui-input-prepend,
  .ui-input-wrap--error .ui-input-append {
    border-color: var(--color-error);
  }

  .ui-input-wrap--error .ui-input-inner:focus-within {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-error) 15%, transparent);
  }

  /* === success state === */
  .ui-input-wrap--success .ui-input-inner {
    border-color: var(--color-success);
  }

  .ui-input-wrap--success .ui-input-prepend,
  .ui-input-wrap--success .ui-input-append {
    border-color: var(--color-success);
  }

  .ui-input-wrap--success .ui-input-inner:focus-within {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-success) 15%, transparent);
  }

  /* === input === */
  .ui-input {
    flex: 1;
    min-width: 0;
    padding: 0.625rem 0.75rem;
    font-size: var(--text-sm);
    background: none;
    border: none;
    outline: none;
    color: var(--color-text);
  }

  .ui-input::placeholder {
    color: var(--color-text-muted);
  }

  /* === prefix / suffix (inside the border) === */
  .ui-input-prefix,
  .ui-input-suffix {
    display: inline-flex;
    align-items: center;
    padding: 0 0.75rem;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    background: var(--color-surface-offset);
    height: 100%;
  }

  .ui-input-prefix {
    border-right: 1px solid var(--color-border);
  }

  .ui-input-suffix {
    border-left: 1px solid var(--color-border);
  }

  /* === hint === */
  .ui-hint {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  /* === error message === */
  .ui-error-wrap {
    display: flex;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .ui-error-icon {
    margin-top: 1px;
    color: var(--color-error);
    flex-shrink: 0;
  }

  .ui-error {
    font-size: var(--text-xs);
    color: var(--color-error);
  }

  /* === success message === */
  .ui-success-wrap {
    display: flex;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .ui-success-icon {
    margin-top: 1px;
    color: var(--color-success);
    flex-shrink: 0;
  }

  .ui-success {
    font-size: var(--text-xs);
    color: var(--color-success);
  }

  @media (max-width: 768px) {
    .ui-input {
      font-size: 16px;
    }
  }
}
</style>