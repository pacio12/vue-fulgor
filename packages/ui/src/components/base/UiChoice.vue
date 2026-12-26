<script setup lang="ts">
// Internal: layout, label and message shared by checkbox, radio and switch.
defineProps<{
  controlId: string
  messageId: string
  message: { type: string; text: string } | null
  label?: string
  disabled?: boolean
}>()
</script>

<template>
  <div
    class="ui-choice"
    :class="{ 'ui-choice--error': message?.type === 'error', 'ui-choice--disabled': disabled }"
  >
    <label :for="controlId" class="ui-choice__row">
      <span class="ui-choice__control">
        <slot />
      </span>
      <span v-if="label">{{ label }}</span>
    </label>

    <p
      v-if="message"
      :id="messageId"
      class="ui-choice__message"
      :class="`ui-choice__message--${message.type}`"
    >
      {{ message.text }}
    </p>
  </div>
</template>
