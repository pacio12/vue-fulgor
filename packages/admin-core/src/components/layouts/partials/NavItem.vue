<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { UiDropdown, UiDropdownContent, UiDropdownTrigger, UiIcon } from '@vue-fulgor/ui'
import { getDeclaredPath } from '../../../router'
import type { AdminRoute } from '../../../router/types'
import AdminIcon from '../../base/AdminIcon.vue'
import NavMenuItems from './NavMenuItems.vue'

const props = defineProps<{
  item: AdminRoute
  /** The entries that lead to the current page. */
  trail: AdminRoute[]
  collapsed?: boolean
}>()

const route = useRoute()
const listId = `app-nav-${useId()}`

const isActive = computed(() => props.trail.includes(props.item))
/** A page below the entry, such as a detail page, is not the entry itself. */
const ariaCurrent = computed(() => {
  if (!isActive.value) return undefined
  return getDeclaredPath(route) === props.item.path ? 'page' : 'true'
})

const isOpen = ref(false)
// Shows where the user is, without closing what they opened.
watch(isActive, (active) => active && (isOpen.value = true), { immediate: true })
</script>

<template>
  <li>
    <RouterLink
      v-if="!item.children && item.path"
      :to="item.path"
      class="app-nav__link"
      :class="{ 'app-nav__link--active': isActive, 'app-nav__link--collapsed': collapsed }"
      :aria-current="ariaCurrent"
      :aria-label="collapsed ? item.label : undefined"
      :title="collapsed ? item.label : undefined"
    >
      <AdminIcon v-if="item.icon" :icon="item.icon" />
      <span v-else-if="collapsed" aria-hidden="true">{{ item.label.charAt(0) }}</span>
      <span v-if="!collapsed" class="app-nav__label">{{ item.label }}</span>
    </RouterLink>

    <!-- Collapsed, the pages of a group open in a menu beside it. -->
    <UiDropdown v-else-if="collapsed" class="app-nav__dropdown">
      <UiDropdownTrigger
        class="app-nav__link app-nav__link--collapsed"
        :class="{ 'app-nav__link--active': isActive }"
        :aria-label="item.label"
        :title="item.label"
      >
        <AdminIcon v-if="item.icon" :icon="item.icon" />
        <span v-else aria-hidden="true">{{ item.label.charAt(0) }}</span>
      </UiDropdownTrigger>
      <UiDropdownContent side="right" :offset="12">
        <NavMenuItems :items="[item]" :current="trail[trail.length - 1]" />
      </UiDropdownContent>
    </UiDropdown>

    <template v-else>
      <button
        type="button"
        class="app-nav__link"
        :class="{ 'app-nav__link--parent': isActive }"
        :aria-expanded="isOpen"
        :aria-controls="listId"
        @click="isOpen = !isOpen"
      >
        <AdminIcon v-if="item.icon" :icon="item.icon" />
        <span class="app-nav__label">{{ item.label }}</span>
        <UiIcon
          name="chevronRight"
          :size="16"
          class="app-nav__chevron"
          :class="{ 'app-nav__chevron--open': isOpen }"
        />
      </button>
      <ul v-show="isOpen" :id="listId" class="app-nav__children">
        <NavItem v-for="(child, index) in item.children" :key="index" :item="child" :trail="trail" />
      </ul>
    </template>
  </li>
</template>

<style scoped>
@layer components {
  .app-nav__link {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.6875rem;
    width: 100%;
    min-height: var(--vf-control-height-md);
    padding: 0.25rem 0.6875rem;
    border-radius: var(--vf-radius-md);
    color: var(--vf-sidebar-text);
    font-size: var(--vf-text-md);
    font-weight: var(--vf-font-weight-medium);
    text-align: left;
    cursor: pointer;
    transition:
      background-color var(--vf-duration-fast) var(--vf-ease),
      color var(--vf-duration-fast) var(--vf-ease);
  }

  .app-nav__link:hover {
    background: color-mix(in srgb, var(--vf-sidebar-active-bg) 50%, transparent);
    color: var(--vf-sidebar-text-strong);
  }

  .app-nav__link:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: 0;
  }

  .app-nav__link--parent { color: var(--vf-sidebar-text-strong); }

  .app-nav__link--active,
  .app-nav__link--active:hover {
    background: var(--vf-sidebar-active-bg);
    color: var(--vf-sidebar-active-text);
    font-weight: var(--vf-font-weight-semibold);
  }

  /* Slanted like the bolt of the logo */
  .app-nav__link--active::before {
    content: "";
    position: absolute;
    left: 0;
    width: 4px;
    height: 1.125rem;
    border-radius: 1px;
    background: var(--vf-color-accent);
    transform: skewX(-20deg);
  }

  .app-nav__link--collapsed {
    justify-content: center;
    padding-inline: 0;
  }

  .app-nav__dropdown { display: flex; }

  .app-nav__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .app-nav__chevron { transition: transform var(--vf-duration-fast) var(--vf-ease); }
  .app-nav__chevron--open { transform: rotate(90deg); }

  .app-nav__children {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 2px 0 2px 1.1875rem;
    padding: 0 0 0 0.625rem;
    border-left: 1px solid color-mix(in srgb, var(--vf-sidebar-text) 25%, transparent);
    list-style: none;
  }
}
</style>
