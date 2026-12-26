<script setup lang="ts">
import type { IconProps } from '../../icons'
import UiIcon from './UiIcon.vue'

withDefaults(defineProps<{
  title?: string
  /** Element of the title: the heading level depends on where the card is. */
  titleTag?: 'h2' | 'h3' | 'h4' | 'div'
  subtitle?: string
  titleIcon?: IconProps
}>(), { titleTag: 'h2' })
</script>

<template>
  <div class="ui-card">
    <div v-if="$slots.header || title || subtitle || titleIcon" class="ui-card__header">
      <slot name="header">
        <component :is="title ? titleTag : 'div'" v-if="title || titleIcon" class="ui-card__title">
          <UiIcon v-if="titleIcon" v-bind="titleIcon" />
          {{ title }}
        </component>
        <div v-if="subtitle" class="ui-card__subtitle">{{ subtitle }}</div>
      </slot>
    </div>

    <div class="ui-card__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-card {
    min-width: 0;
    border: 1px solid var(--vf-color-border);
    border-radius: var(--vf-radius-lg);
    background: var(--vf-color-surface);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
  }

  .ui-card__header {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--vf-color-border);
    font-size: var(--vf-text-lg);
    font-weight: var(--vf-font-weight-semibold);
  }

  .ui-card__title {
    margin: 0;
    font-size: inherit;
    font-weight: inherit;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .ui-card__subtitle {
    margin-top: 0.1875rem;
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-sm);
    font-weight: var(--vf-font-weight-regular);
  }

  .ui-card__body { padding: 1.25rem; }
}
</style>
