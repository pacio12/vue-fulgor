<script setup lang="ts">
import { useRouter } from 'vue-router'
import { UiDropdownItem } from '@vue-fulgor/ui'
import type { AdminRoute } from '../../../router/types'
import AdminIcon from '../../base/AdminIcon.vue'

/** The pages of a group as items of a dropdown, with a heading for each group inside it. */
defineProps<{
  items: AdminRoute[]
  /** The entry of the current page. */
  current?: AdminRoute
}>()

const router = useRouter()
</script>

<template>
  <template v-for="(item, index) in items" :key="index">
    <div v-if="item.children" role="group" :aria-label="item.label" class="nav-menu-group">
      <div class="nav-menu-group__label" aria-hidden="true">{{ item.label }}</div>
      <NavMenuItems :items="item.children" :current="current" />
    </div>

    <UiDropdownItem
      v-else-if="item.path"
      class="nav-menu-item"
      :aria-current="item === current ? 'page' : undefined"
      @select="router.push(item.path)"
    >
      <AdminIcon v-if="item.icon" :icon="item.icon" :size="16" />
      {{ item.label }}
    </UiDropdownItem>
  </template>
</template>

<style scoped>
@layer components {
  .nav-menu-group:not(:first-child) {
    margin-top: 0.25rem;
    padding-top: 0.25rem;
    border-top: 1px solid var(--vf-color-border);
  }

  .nav-menu-group__label {
    padding: 0.375rem 0.625rem 0.25rem;
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-xs);
    font-weight: var(--vf-font-weight-medium);
  }

  .nav-menu-item[aria-current] {
    color: var(--vf-color-primary-text);
    font-weight: var(--vf-font-weight-medium);
  }
}
</style>
