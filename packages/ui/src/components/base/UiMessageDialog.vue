<script setup lang="ts">
import UiModal from './UiModal.vue'
import UiButton from './UiButton.vue'
import UiIcon from './UiIcon.vue'

withDefaults(defineProps<{
  modelValue: boolean
  title: string
  message?: string
  buttonText?: string
  variant?: 'info' | 'success' | 'warning' | 'danger'
}>(), {
  message: '',
  buttonText: 'OK',
  variant: 'info',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'close'): void
}>()

function close() {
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
      @update:modelValue="emit('update:modelValue', $event)"
      @close="emit('close')"
  >
    <div class="ui-message-dialog">
      <div class="ui-message-dialog__icon" :class="`ui-message-dialog__icon--${variant}`" aria-hidden="true">
        <UiIcon
            :name="
            variant === 'success'
              ? 'circleCheck'
              : variant === 'warning'
              ? 'triangleAlert'
              : variant === 'danger'
              ? 'circleX'
              : 'circleAlert'
          "
            :size="20"
        />
      </div>
    </div>

    <template #footer>
      <UiButton @click="close">
        {{ buttonText }}
      </UiButton>
    </template>
  </UiModal>
</template>

<style scoped>
@layer components {
  .ui-message-dialog {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .ui-message-dialog__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-full);
  }

  .ui-message-dialog__icon--info {
    background: color-mix(in oklch, var(--color-primary) 12%, transparent);
    color: var(--color-primary);
  }

  .ui-message-dialog__icon--success {
    background: color-mix(in oklch, var(--color-success) 12%, transparent);
    color: var(--color-success);
  }

  .ui-message-dialog__icon--warning {
    background: color-mix(in oklch, var(--color-warning) 12%, transparent);
    color: var(--color-warning);
  }

  .ui-message-dialog__icon--danger {
    background: color-mix(in oklch, var(--color-error) 12%, transparent);
    color: var(--color-error);
  }
}
</style>