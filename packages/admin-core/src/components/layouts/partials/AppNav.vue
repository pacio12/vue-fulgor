<script setup lang="ts">
import { computed, useId } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminCore } from '../../../composables/useAdminCore'
import { useAdminLabels } from '../../../composables/useAdminLabels'
import { findTrail, getDeclaredPath } from '../../../router'
import type { AdminRoute } from '../../../router/types'
import NavItem from './NavItem.vue'

defineProps<{ collapsed?: boolean }>()

const { routes } = useAdminCore()
const labels = useAdminLabels()
const route = useRoute()
const id = `app-nav-${useId()}`

const trail = computed(() => findTrail(routes.value, getDeclaredPath(route)))

/** Sections in order of appearance: routes that name the same one are listed together. */
const sections = computed(() => {
  const groups = new Map<string, AdminRoute[]>()
  for (const item of routes.value) {
    const name = item.section ?? ''
    groups.set(name, [...(groups.get(name) ?? []), item])
  }
  return [...groups].map(([name, items]) => ({ name, items }))
})
</script>

<template>
  <nav :aria-label="labels.mainNavigation" class="app-nav" :class="{ 'app-nav--collapsed': collapsed }">
    <div v-for="({ name, items }, index) in sections" :key="items[0]!.id" class="app-nav__section">
      <p v-if="name && !collapsed" :id="`${id}-${index}`" class="app-nav__heading">{{ name }}</p>
      <ul
        class="app-nav__list"
        :aria-labelledby="name && !collapsed ? `${id}-${index}` : undefined"
        :aria-label="name && collapsed ? name : undefined"
      >
        <NavItem
          v-for="item in items"
          :key="item.id"
          :item="item"
          :trail="trail"
          :collapsed="collapsed"
        />
      </ul>
    </div>
  </nav>
</template>

<style scoped>
@layer components {
  .app-nav {
    flex: 1;
    min-height: 0;
    padding: 0.25rem 0.75rem;
    overflow-y: auto;
  }

  .app-nav__heading {
    margin: 1.125rem 0 0.375rem;
    padding: 0 0.6875rem;
    color: var(--vf-sidebar-text);
    font-size: var(--vf-text-xs);
    font-weight: var(--vf-font-weight-medium);
  }

  .app-nav__list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .app-nav--collapsed .app-nav__section + .app-nav__section {
    margin-top: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid color-mix(in srgb, var(--vf-sidebar-text) 25%, transparent);
  }
}
</style>
