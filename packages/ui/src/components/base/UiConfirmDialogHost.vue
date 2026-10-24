<script setup lang="ts">
import UiConfirmDialog from './UiConfirmDialog.vue'
import { useConfirm } from '../../composables/useConfirm'
import {ref} from "vue";

const confirm = useConfirm()
const confirm_state = ref(confirm.state);
</script>

<template>
  <UiConfirmDialog
      :model-value="confirm_state.open"
      :title="confirm_state.title"
      :message="confirm_state.message"
      :confirm-text="confirm_state.confirmText"
      :cancel-text="confirm_state.cancelText"
      :variant="confirm_state.variant"
      @update:modelValue="(value) => { if (!value) confirm.close() }"
      @confirm="confirm.onConfirm"
      @cancel="confirm.onCancel"
  />
</template>