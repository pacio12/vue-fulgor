<script setup lang="ts">
import { computed } from 'vue'
import { useUiStore } from '@vue-fulgor/admin-core'
import { UiCard, UiRadio } from '@vue-fulgor/ui'
import { demoTheme, demoThemeOptions } from '../themes'
import { colorModeOptions } from './settings.data'

const ui = useUiStore()
const colorMode = computed({ get: () => ui.theme, set: ui.setTheme })
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <header>
      <h1 class="ui-title">Appearance</h1>
      <p class="ui-subtitle">The same layout and components, with other design tokens.</p>
    </header>

    <UiCard title="Theme">
      <div class="space-y-4" role="radiogroup" aria-label="Theme">
        <UiRadio
          v-for="option in demoThemeOptions"
          :key="option.value"
          v-model="demoTheme"
          name="theme"
          v-bind="option"
        />
      </div>
    </UiCard>

    <UiCard title="Color mode">
      <div class="space-y-4" role="radiogroup" aria-label="Color mode">
        <UiRadio
          v-for="option in colorModeOptions"
          :key="option.value"
          v-model="colorMode"
          name="color-mode"
          v-bind="option"
        />
      </div>
    </UiCard>
  </div>
</template>
