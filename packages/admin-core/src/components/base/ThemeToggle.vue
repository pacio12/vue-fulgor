<script setup lang="ts">
import { computed } from 'vue'
import { UiButton } from '@vue-fulgor/ui'
import { useAdminLabels } from '../../composables/useAdminLabels'
import { useUiStore } from '../../stores/ui'

const ui = useUiStore()
const labels = useAdminLabels()

const icons = { light: 'sun', dark: 'moon', system: 'monitor' } as const

/** What pressing the button does: the icon shows the current choice. */
const label = computed(() => {
  if (ui.theme === 'light') return labels.value.useDarkTheme
  if (ui.theme === 'dark') return labels.value.useSystemTheme
  return labels.value.useLightTheme
})
</script>

<template>
  <UiButton
    variant="ghost"
    :icon="icons[ui.theme]"
    :aria-label="label"
    :title="label"
    @click="ui.toggleTheme()"
  />
</template>
