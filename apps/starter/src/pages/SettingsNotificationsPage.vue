<script setup lang="ts">
import { ref } from 'vue'
import { UiCard, UiSwitch } from '@vue-fulgor/ui'
import { notificationChannels } from './settings.data'

const channels = ref(notificationChannels.map((channel) => ({ ...channel })))
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <header>
      <h1 class="ui-title">Notifications</h1>
      <p class="ui-subtitle">Choose what you want to be told about.</p>
    </header>

    <UiCard>
      <div class="space-y-4">
        <UiSwitch
          v-for="channel in channels"
          :key="channel.id"
          v-model="channel.enabled"
          :label="channel.label"
          :hint="channel.hint"
        />
      </div>
    </UiCard>
  </div>
</template>
