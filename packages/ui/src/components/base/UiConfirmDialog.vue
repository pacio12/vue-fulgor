<script setup lang="ts">
import UiButton from './UiButton.vue'
import UiDialogIcon from './UiDialogIcon.vue'
import UiModal, { type ModalLabels } from './UiModal.vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    message?: string
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'danger'
    /** While true the dialog cannot be closed. */
    loading?: boolean
    closeOnBackdrop?: boolean
    closeOnEsc?: boolean
    labels?: Partial<ModalLabels>
  }>(),
  {
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'default',
    closeOnBackdrop: true,
    closeOnEsc: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

// The buttons can still be pressed while the dialog fades out: a double click must not
// confirm twice.
function confirm() {
  if (props.modelValue) emit('confirm')
}

function cancel() {
  if (!props.modelValue) return
  emit('update:modelValue', false)
  emit('cancel')
}
</script>

<template>
  <UiModal
    :model-value="modelValue"
    role="alertdialog"
    :title="title"
    :description="message"
    size="sm"
    initial-focus=".ui-confirm-dialog__cancel"
    :close-on-backdrop="closeOnBackdrop && !loading"
    :close-on-esc="closeOnEsc && !loading"
    :labels="labels"
    @close="!loading && cancel()"
  >
    <template #icon>
      <UiDialogIcon :variant="variant === 'danger' ? 'danger' : 'primary'" />
    </template>

    <template #footer>
      <UiButton
        class="ui-confirm-dialog__cancel"
        variant="secondary"
        :disabled="loading"
        @click="cancel"
      >
        {{ cancelText }}
      </UiButton>
      <UiButton
        :variant="variant === 'danger' ? 'danger' : 'primary'"
        :loading="loading"
        @click="confirm"
      >
        {{ confirmText }}
      </UiButton>
    </template>
  </UiModal>
</template>
