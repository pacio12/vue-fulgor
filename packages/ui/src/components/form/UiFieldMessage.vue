<script setup lang="ts">
import UiIcon from '../base/UiIcon.vue'

// Internal: the hint, error or success text below a field.
defineProps<{
  message: { type: 'hint' | 'error' | 'success'; text: string } | null
}>()
</script>

<template>
  <p v-if="message" class="ui-field__message" :class="`ui-field__message--${message.type}`">
    <UiIcon
      v-if="message.type !== 'hint'"
      class="ui-field__message-icon"
      :name="message.type === 'error' ? 'circleAlert' : 'circleCheck'"
      :size="16"
    />
    <span>{{ message.text }}</span>
  </p>
</template>
