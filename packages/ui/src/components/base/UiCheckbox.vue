<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'

interface UiCheckboxProps {
  id?: string
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
  indeterminate?: boolean
}

const props = withDefaults(defineProps<UiCheckboxProps>(), {
  disabled: false,
  indeterminate: false,
})

const model = defineModel<boolean>({ default: false })

const inputRef = ref<HTMLInputElement | null>(null)

const generatedId = `ui-checkbox-${Math.random().toString(36).slice(2, 9)}`
const inputId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint && !props.error) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  return ids.length ? ids.join(' ') : undefined
})

function syncIndeterminate() {
  if (!inputRef.value) return
  inputRef.value.indeterminate = props.indeterminate
}

onMounted(() => {
  syncIndeterminate()
})

watch(
    () => props.indeterminate,
    () => {
      syncIndeterminate()
    }
)
</script>

<template>
  <div
      class="ui-checkbox-wrap"
      :class="{
      'ui-checkbox-wrap--error': error,
      'ui-checkbox-wrap--disabled': disabled,
    }"
  >
    <label class="ui-checkbox">
      <span class="ui-checkbox__control">
        <input
            :id="inputId"
            ref="inputRef"
            v-model="model"
            class="ui-checkbox__input"
            type="checkbox"
            :disabled="disabled"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="describedBy"
        >

        <span class="ui-checkbox__box" aria-hidden="true">
          <UiIcon
              v-if="indeterminate"
              name="minus"
              :size="14"
              class="ui-checkbox__icon"
          />
          <UiIcon
              v-else-if="model"
              name="check"
              :size="14"
              class="ui-checkbox__icon"
          />
        </span>
      </span>

      <span class="ui-checkbox__content">
        <span v-if="label" class="ui-checkbox__label">
          {{ label }}
        </span>

        <span
            v-if="hint && !error"
            :id="hintId"
            class="ui-checkbox__hint"
        >
          {{ hint }}
        </span>

        <span
            v-if="error"
            :id="errorId"
            class="ui-checkbox__error"
        >
          {{ error }}
        </span>
      </span>
    </label>
  </div>
</template>

<style scoped>
@layer components {
  .ui-checkbox-wrap {
    font-family: var(--vf-font-sans);
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .ui-checkbox {
    display: inline-flex;
    align-items: flex-start;
    gap: 0.75rem;
    cursor: pointer;
    user-select: none;
  }

  .ui-checkbox-wrap--disabled .ui-checkbox {
    cursor: not-allowed;
    opacity: 0.7;
  }

  .ui-checkbox__control {
    position: relative;
    flex-shrink: 0;
    margin-top: 0.125rem;
  }

  .ui-checkbox__input {
    position: absolute;
    inset: 0;
    width: 1.125rem;
    height: 1.125rem;
    opacity: 0;
    cursor: inherit;
  }

  .ui-checkbox__box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.125rem;
    height: 1.125rem;
    border: 1px solid var(--color-border);
    border-radius: calc(var(--radius-sm) - 1px);
    background: var(--color-surface);
    color: white;
    transition:
        background-color var(--transition-ui),
        border-color var(--transition-ui),
        box-shadow var(--transition-ui),
        transform var(--transition-ui);
  }

  .ui-checkbox__input:focus-visible + .ui-checkbox__box {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 15%, transparent);
  }

  .ui-checkbox__input:checked + .ui-checkbox__box,
  .ui-checkbox__input:indeterminate + .ui-checkbox__box {
    background: var(--color-primary);
    border-color: var(--color-primary);
  }

  .ui-checkbox-wrap--error .ui-checkbox__input:not(:checked):not(:indeterminate) + .ui-checkbox__box {
    border-color: var(--color-error);
  }

  .ui-checkbox-wrap--error .ui-checkbox__input:focus-visible + .ui-checkbox__box {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-error) 15%, transparent);
  }

  .ui-checkbox__icon {
    color: var(--color-text-inverse);
  }

  .ui-checkbox__content {
    display: inline-flex;
    flex-direction: column;
    gap: 0.125rem;
    min-width: 0;
  }

  .ui-checkbox__label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
    line-height: 1.4;
  }

  .ui-checkbox__hint {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    line-height: 1.4;
  }

  .ui-checkbox__error {
    font-size: var(--text-xs);
    color: var(--color-error);
    line-height: 1.4;
  }
}
</style>