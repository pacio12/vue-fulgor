<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { UiDropdown, UiDropdownContent, UiDropdownTrigger, UiIcon } from '@vue-fulgor/ui'
import { useAdminLabels } from '../../../composables/useAdminLabels'
import { useBreadcrumbs } from '../../../composables/useBreadcrumbs'
import NavMenuItems from './NavMenuItems.vue'

const { items } = useBreadcrumbs()
const labels = useAdminLabels()
</script>

<template>
  <nav :aria-label="labels.breadcrumbs" class="app-breadcrumbs">
    <ol class="app-breadcrumbs__list">
      <li v-for="(item, index) in items" :key="index" class="app-breadcrumbs__item">
        <UiIcon v-if="index > 0" name="chevronRight" :size="14" class="app-breadcrumbs__separator" />

        <UiDropdown v-if="item.children" class="app-breadcrumbs__dropdown">
          <UiDropdownTrigger
            class="app-breadcrumbs__link"
            :aria-current="index === items.length - 1 ? 'page' : undefined"
          >
            <span class="app-breadcrumbs__label">{{ item.label }}</span>
            <UiIcon name="chevronDown" :size="14" />
          </UiDropdownTrigger>
          <UiDropdownContent>
            <NavMenuItems :items="item.children" />
          </UiDropdownContent>
        </UiDropdown>

        <span v-else-if="index === items.length - 1" class="app-breadcrumbs__current app-breadcrumbs__label" aria-current="page">
          {{ item.label }}
        </span>

        <RouterLink v-else-if="item.path" :to="item.path" class="app-breadcrumbs__link">
          <span class="app-breadcrumbs__label">{{ item.label }}</span>
        </RouterLink>

        <span v-else class="app-breadcrumbs__text app-breadcrumbs__label">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
@layer components {
  .app-breadcrumbs { min-width: 0; }

  .app-breadcrumbs__list {
    display: flex;
    align-items: center;
    margin: 0;
    padding: 0;
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-md);
    list-style: none;
  }

  .app-breadcrumbs__item {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  /* When there is no room every segment is cut, the current page less than the others. */
  .app-breadcrumbs__item:last-child { flex-shrink: 0.5; }

  .app-breadcrumbs__dropdown { min-width: 0; }

  .app-breadcrumbs__separator { opacity: 0.7; }

  .app-breadcrumbs__link {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    min-width: 0;
    padding: 0.25rem 0.375rem;
    border-radius: var(--vf-radius-sm);
  }

  .app-breadcrumbs__label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .app-breadcrumbs__link:hover,
  .app-breadcrumbs__link[aria-expanded="true"] {
    background: var(--vf-color-surface-muted);
    color: var(--vf-color-text);
  }

  .app-breadcrumbs__link:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: 0;
  }

  .app-breadcrumbs__text,
  .app-breadcrumbs__current { padding: 0.25rem 0.375rem; }

  .app-breadcrumbs__current {
    color: var(--vf-color-text);
    font-weight: var(--vf-font-weight-medium);
  }

  /* Only the current page fits next to the buttons. */
  @media (max-width: 767.98px) {
    .app-breadcrumbs__item:not(:last-child),
    .app-breadcrumbs__separator { display: none; }
  }
}
</style>
