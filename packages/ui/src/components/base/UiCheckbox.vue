<script setup lang="ts">
import { onMounted, onUpdated, ref } from 'vue'
import { useField } from '../../composables/useField'
import UiChoice from './UiChoice.vue'
import UiIcon from './UiIcon.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  id?: string
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
  indeterminate?: boolean
}>()

const model = defineModel<boolean>({ default: false })
const inputRef = ref<HTMLInputElement | null>(null)
const { id, messageId, message, rootAttrs, controlAttrs } = useField(props)

// Only a DOM property, and the browser clears it on every click.
function syncIndeterminate() {
  if (inputRef.value) inputRef.value.indeterminate = props.indeterminate
}
onMounted(syncIndeterminate)
onUpdated(syncIndeterminate)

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
      class="ui-choice__input ui-checkbox__input"
      type="checkbox"
      :disabled="disabled"
      v-bind="controlAttrs"
    />
    <UiIcon
      v-if="indeterminate || model"
      class="ui-checkbox__icon"
      :name="indeterminate ? 'minus' : 'check'"
      :size="14"
      :stroke-width="3"
    />
  </UiChoice>
</template>

<style scoped>
@layer components {
  .ui-checkbox__input { border-radius: var(--vf-radius-sm); }

  .ui-checkbox__icon {
    position: absolute;
    inset: 0;
    margin: auto;
    color: var(--vf-color-on-primary);
    pointer-events: none;
  }
}
</style>
