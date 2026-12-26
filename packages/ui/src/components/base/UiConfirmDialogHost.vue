<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { useConfirm } from '../../composables/useConfirm'
import UiConfirmDialog from './UiConfirmDialog.vue'
import type { ModalLabels } from './UiModal.vue'

defineProps<{
  /** Texts to replace, for example to translate them. */
  labels?: Partial<ModalLabels>
}>()

const { state, onCancel, onConfirm } = useConfirm()

// Without a dialog nobody can answer.
onBeforeUnmount(onCancel)
</script>

<template>
  <UiConfirmDialog
    :model-value="state.open"
    :title="state.title"
    :message="state.message"
    :confirm-text="state.confirmText"
    :cancel-text="state.cancelText"
    :variant="state.variant"
    :close-on-backdrop="state.closeOnBackdrop"
    :close-on-esc="state.closeOnEsc"
    :labels="labels"
    @confirm="onConfirm"
    @cancel="onCancel"
  />
</template>
