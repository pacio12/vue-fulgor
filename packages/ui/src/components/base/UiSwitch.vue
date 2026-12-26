<script setup lang="ts">
import { ref } from 'vue'
import { useField } from '../../composables/useField'
import UiChoice from './UiChoice.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  id?: string
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
}>()

const model = defineModel<boolean>({ default: false })
const inputRef = ref<HTMLInputElement | null>(null)
const { id, messageId, message, rootAttrs, controlAttrs } = useField(props)

defineExpose({
  focus: () => inputRef.value?.focus(),
})
</script>

<template>
  <UiChoice
    v-bind="rootAttrs"
    class="ui-switch"
    :control-id="id"
    :message-id="messageId"
    :message="message"
    :label="label"
    :disabled="disabled"
  >
    <input
      :id="id"
      ref="inputRef"
      v-model="model"
      class="ui-choice__input ui-switch__input"
      type="checkbox"
      role="switch"
      :disabled="disabled"
      v-bind="controlAttrs"
    />
    <span class="ui-switch__thumb" aria-hidden="true" />
  </UiChoice>
</template>

<style scoped>
@layer components {
  .ui-switch.ui-choice { --vf-choice-width: 2rem; }

  .ui-switch__input { border-radius: var(--vf-radius-full); }

  .ui-switch__thumb {
    position: absolute;
    top: 0.1875rem;
    left: 0.1875rem;
    width: 0.75rem;
    height: 0.75rem;
    border: 6px solid var(--vf-color-border-control);
    border-radius: var(--vf-radius-full);
    pointer-events: none;
    transition:
      translate var(--vf-duration-fast) var(--vf-ease),
      border-color var(--vf-duration-fast) var(--vf-ease);
  }

  .ui-switch__input:checked + .ui-switch__thumb {
    translate: 0.875rem;
    border-color: var(--vf-color-on-primary);
  }
}
</style>
