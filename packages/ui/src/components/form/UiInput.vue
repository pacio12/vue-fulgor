<script setup lang="ts">
import { ref } from 'vue'
import { useField } from '../../composables/useField'
import UiFieldMessage from './UiFieldMessage.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    hint?: string
    error?: string
    success?: string
    type?: 'text' | 'password' | 'number' | 'email' | 'date' | 'url' | 'tel' | 'search'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
  }>(),
  { type: 'text', size: 'md' },
)

const model = defineModel<string | number>()
const inputRef = ref<HTMLInputElement | null>(null)
const { id, messageId, message, rootAttrs, controlAttrs } = useField(props)

defineExpose({
  focus: () => inputRef.value?.focus(),
})
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="ui-field"
    :class="[
      `ui-field--${size}`,
      {
        'ui-field--error': error,
        'ui-field--success': success && !error,
        'ui-field--disabled': disabled,
      },
    ]"
  >
    <label v-if="label" :for="id" class="ui-field__label">{{ label }}</label>

    <div class="ui-input">
      <div v-if="$slots.prepend" class="ui-input__addon ui-input__addon--start">
        <slot name="prepend" />
      </div>

      <div class="ui-field__box ui-input__box">
        <span v-if="$slots.prefix" class="ui-input__affix ui-input__affix--start">
          <slot name="prefix" />
        </span>

        <input
          :id="id"
          ref="inputRef"
          v-model="model"
          class="ui-field__native ui-input__native"
          :type="type"
          :disabled="disabled"
          v-bind="controlAttrs"
        />

        <span v-if="$slots.suffix" class="ui-input__affix ui-input__affix--end">
          <slot name="suffix" />
        </span>
      </div>

      <div v-if="$slots.append" class="ui-input__addon ui-input__addon--end">
        <slot name="append" />
      </div>
    </div>

    <UiFieldMessage :id="messageId" :message="message" />
  </div>
</template>

<style scoped>
@layer components {
  .ui-input {
    display: flex;
    align-items: stretch;
  }

  .ui-input__box { min-width: 0; }

  .ui-input__native {
    align-self: stretch;
    padding-inline: 0.75rem;
  }

  /* Inside the border */
  .ui-input__affix {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    color: var(--vf-color-text-muted);
  }

  .ui-input__affix--start { padding-left: 0.75rem; }
  .ui-input__affix--end { padding-right: 0.75rem; }
  .ui-input__affix--start + .ui-input__native { padding-left: 0.5rem; }

  /* Outside the border */
  .ui-input__addon {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    padding-inline: 0.75rem;
    border: 1px solid var(--vf-color-border-control);
    background: var(--vf-color-surface-muted);
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-md);
    white-space: nowrap;
  }

  .ui-input__addon--start {
    border-right: 0;
    border-radius: var(--vf-radius-md) 0 0 var(--vf-radius-md);
  }

  .ui-input__addon--end {
    border-left: 0;
    border-radius: 0 var(--vf-radius-md) var(--vf-radius-md) 0;
  }

  .ui-input__addon--start + .ui-input__box {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }

  .ui-input__box:has(+ .ui-input__addon--end) {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  .ui-field--error .ui-input__addon { border-color: var(--vf-color-danger); }
  .ui-field--success .ui-input__addon { border-color: var(--vf-color-success); }
  .ui-field--disabled .ui-input__addon { border-color: var(--vf-color-border); }
}
</style>
