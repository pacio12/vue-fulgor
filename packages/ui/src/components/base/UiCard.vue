<script setup lang="ts">
import type { IconProps } from '../../icons'
import UiIcon from './UiIcon.vue'


interface UiCardProps {
  title?: string,
  subtitle?: string,
  titleIcon?: IconProps
}

defineProps<UiCardProps>()
</script>

<template>
  <div class="ui-card">
    <div class="ui-card__header">
      <div v-if="$slots.header">
        <slot name="header" />
      </div>
      <div v-else>
        <div class="flex items-center gap-2">
          <div v-if="titleIcon" class="ui-card__title-icon">
            <UiIcon :name="titleIcon.name" :size="titleIcon.size" :stroke-width="titleIcon.strokeWidth" />
          </div>
          <div v-if="title" class="ui-card__title">{{ title }}</div>
        </div>
        <div v-if="subtitle" class="ui-card__subtitle">{{ subtitle }}</div>
      </div>
    </div>

    <div class="ui-card__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-card {
    font-family: var(--vf-font-sans);
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    transition: box-shadow var(--transition-ui), border-color var(--transition-ui);
  }

  .ui-card:hover {
    box-shadow: var(--shadow-md);
    border-color: var(--color-surface-offset-2);
  }

  .ui-card__header {
    border-bottom: 1px solid var(--color-border);
    padding: 0.875rem 1.125rem;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
  }

  .ui-card__title {
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .ui-card__subtitle {
    margin-top: var(--space-1);
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
  .ui-card__body {
    padding: 1rem 1.125rem;
  }
}
</style>