<script setup lang="ts">
import { ref } from 'vue'
import { useField } from '../../composables/useField'
import UiChoice from './UiChoice.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  id?: string
  name: string
  value: string | number
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
}>()

const model = defineModel<string | number | null>()
const inputRef = ref<HTMLInputElement | null>(null)
const { id, messageId, message, rootAttrs, controlAttrs } = useField(props)

defineExpose({
  focus: () => inputRef.value?.focus(),
})
</script>

<template>
  <UiChoice
    v-bind="rootAttrs"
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
      class="ui-choice__input ui-radio__input"
      type="radio"
      :name="name"
      :value="value"
      :disabled="disabled"
      v-bind="controlAttrs"
    />
  </UiChoice>
</template>

<style scoped>
@layer components {
  .ui-radio__input { border-radius: var(--vf-radius-full); }

  /* The border draws the ring around the dot, so it also shows with forced colors. */
  .ui-radio__input:checked {
    border-width: 5px;
    background: var(--vf-color-on-primary);
  }
}
</style>
