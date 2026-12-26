<script setup lang="ts">
import UiButton from './UiButton.vue'
import UiDialogIcon from './UiDialogIcon.vue'
import UiModal, { type ModalLabels } from './UiModal.vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    message?: string
    buttonText?: string
    variant?: 'info' | 'success' | 'warning' | 'danger'
    labels?: Partial<ModalLabels>
  }>(),
  { buttonText: 'OK', variant: 'info' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'close'): void
}>()

function close() {
  if (!props.modelValue) return
  emit('update:modelValue', false)
  emit('close')
}
</script>

<template>
  <UiModal
    :model-value="modelValue"
    :title="title"
    :description="message"
    size="sm"
    initial-focus=".ui-message-dialog__button"
    :labels="labels"
    @close="close"
  >
    <template #icon>
      <UiDialogIcon :variant="variant" />
    </template>

    <template #footer>
      <UiButton class="ui-message-dialog__button" @click="close">{{ buttonText }}</UiButton>
    </template>
  </UiModal>
</template>
