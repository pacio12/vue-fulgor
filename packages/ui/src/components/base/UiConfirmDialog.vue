<script setup lang="ts">
import UiModal from './UiModal.vue'
import UiButton from './UiButton.vue'
import UiIcon from './UiIcon.vue'

withDefaults(defineProps<{
  modelValue: boolean
  title: string
  message?: string
  confirmText?: string
  cancelText?: string
  variant?: 'default' | 'danger'
  loading?: boolean
}>(), {
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  variant: 'default',
  loading: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

function close() {
  emit('update:modelValue', false)
}

function onCancel() {
  emit('cancel')
  close()
}

function onConfirm() {
  emit('confirm')
}
</script>

<template>
  <UiModal
      :model-value="modelValue"
      :title="title"
      :description="message"
      size="sm"
      initial-focus=".ui-confirm-dialog__cancel"
      @update:modelValue="emit('update:modelValue', $event)"
      @close="emit('cancel')"
  >
    <div class="ui-confirm-dialog">
      <div
          class="ui-confirm-dialog__icon"
          :class="`ui-confirm-dialog__icon--${variant}`"
          aria-hidden="true"
      >
        <UiIcon
            :name="variant === 'danger' ? 'triangleAlert' : 'circleAlert'"
            :size="20"
        />
      </div>
    </div>

    <template #footer>
      <UiButton
          class="ui-confirm-dialog__cancel"
          variant="ghost"
          @click="onCancel"
      >
        {{ cancelText }}
      </UiButton>

      <UiButton
          :variant="variant === 'danger' ? 'danger' : 'primary'"
          :loading="loading"
          @click="onConfirm"
      >
        {{ confirmText }}
      </UiButton>
    </template>
  </UiModal>
</template>

<style scoped>
@layer components {
  .ui-confirm-dialog {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .ui-confirm-dialog__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-full);
    flex-shrink: 0;
  }

  .ui-confirm-dialog__icon--default {
    background: color-mix(in oklch, var(--color-primary) 12%, transparent);
    color: var(--color-primary);
  }

  .ui-confirm-dialog__icon--danger {
    background: color-mix(in oklch, var(--color-error) 12%, transparent);
    color: var(--color-error);
  }
}
</style>