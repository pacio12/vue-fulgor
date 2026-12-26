<template>
  <aside
      class="fixed lg:sticky lg:top-0 inset-y-0 left-0 z-50 flex h-screen flex-col bg-[var(--color-surface)] border-r border-[var(--color-border)] transition-all duration-300 lg:z-auto"
      :class="[
        ui.mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ui.sidebarCollapsed ? 'w-[68px]' : 'w-[240px]'
      ]"
  >
    <!-- Expanded logo -->
    <div
        v-if="!ui.sidebarCollapsed"
        class="flex h-16 items-center gap-3 px-4 border-b border-[var(--color-border)] flex-shrink-0"
    >
      <RouterLink
          to="/"
          class="flex min-w-0 flex-1 items-center gap-3"
          aria-label="VueFulgor — Home"
      >
        <img
            :src="vuefulgorLogo"
            alt="VueFulgor"
            class="h-auto w-auto m-auto flex-shrink-0"
        />

        <!-- <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-[var(--color-text)]">
            VueFulgor
          </p>
          <p class="truncate text-xs text-[var(--color-text-muted)]">
            Vue starter
          </p>
        </div> -->
      </RouterLink>

      <button
          v-show="isDesktop"
          class="sidebar-collapse-btn rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)] transition-colors flex-shrink-0"
          @click="ui.toggleSidebar()"
          aria-label="Collapse sidebar"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
              d="M10 12L6 8L10 4"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <!-- Collapsed logo -->
    <div
        v-else
        class="flex h-16 flex-col items-center justify-center gap-1 border-b border-[var(--color-border)] flex-shrink-0"
    >
      <RouterLink
          to="/"
          class="flex items-center justify-center"
          aria-label="VueFulgor — Home"
      >
        <img
            :src="vuefulgorMark"
            alt="VueFulgor"
            class="h-9 w-9"
        />
      </RouterLink>

      <button
          v-show="isDesktop"
          class="sidebar-collapse-btn rounded-md p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg)] hover:text-[var(--color-text)] transition-colors"
          @click="ui.toggleSidebar()"
          aria-label="Expand sidebar"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path
              d="M6 12L10 8L6 4"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <!-- Nav -->
    <nav class="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
      <template v-for="(item, index) in groupedItems" :key="index">
        <!-- Section label -->
        <p
            v-if="item.type === 'section' && !ui.sidebarCollapsed"
            class="px-2 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)] opacity-60"
        >
          {{ item.label }}
        </p>

        <div
            v-else-if="item.type === 'section' && ui.sidebarCollapsed"
            class="my-1 mx-2 border-t border-[var(--color-border)]"
        />

        <!-- Simple link -->
        <RouterLink
            v-else-if="item.type === 'link'"
            :to="`/${item.path}`"
            class="sidebar-link flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors"
            :class="isActive(item.path) ? 'sidebar-link--active' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'"
            :title="ui.sidebarCollapsed ? item.label : undefined"
            @click="ui.closeMobileSidebar()"
        >
          <UiIcon
              v-if="item.icon"
              v-bind="item.icon"
              class="h-[18px] w-[18px] flex-shrink-0"
          />
          <span v-if="!ui.sidebarCollapsed" class="truncate">{{ item.label }}</span>
        </RouterLink>

        <!-- Collapsible group -->
        <div v-else-if="item.type === 'group'" class="sidebar-group">
          <button
              type="button"
              class="sidebar-link flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors"
              :class="isGroupActive(item) ? 'sidebar-link--active' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'"
              :title="ui.sidebarCollapsed ? item.label : undefined"
              :aria-expanded="isGroupExpanded(item)"
              @click="toggleGroup(item)"
          >
            <UiIcon
                v-if="item.icon"
                v-bind="item.icon"
                class="h-[18px] w-[18px] flex-shrink-0"
            />
            <span
                v-if="!ui.sidebarCollapsed"
                class="truncate flex-1 text-left"
            >
              {{ item.label }}
            </span>

            <svg
                v-if="!ui.sidebarCollapsed"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                class="sidebar-group-chevron flex-shrink-0"
                :class="{ 'is-open': isGroupExpanded(item) }"
            >
              <path
                  d="M6 4L10 8L6 12"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              />
            </svg>
          </button>

          <div
              v-if="!ui.sidebarCollapsed"
              class="sidebar-group-children-wrap"
              :class="{ 'is-open': isGroupExpanded(item) }"
          >
            <div class="sidebar-group-children">
              <RouterLink
                  v-for="child in item.children"
                  :key="child.path"
                  :to="`/${child.path}`"
                  class="sidebar-link flex items-center gap-3 rounded-lg px-2.5 py-2 text-[0.8125rem] leading-5 font-medium transition-colors"
                  :class="isActive(child.path ?? '') ? 'sidebar-link--active' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'"
                  @click="ui.closeMobileSidebar()"
              >
                <UiIcon
                    v-if="child.icon"
                    v-bind="child.icon"
                    class="h-[18px] w-[18px] flex-shrink-0"
                />
                <span class="truncate">{{ child.label }}</span>
              </RouterLink>
            </div>
          </div>
        </div>
      </template>
    </nav>

    <!-- User -->
    <!-- <UserDropdown /> -->
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAdminCore } from '../../../composables/useAdminCore'
import { useUiStore } from '../../../stores/ui'
import { UiIcon } from '@vue-fulgor/ui'
import type { Route } from '../../../router/types'

import vuefulgorLogo from '../../../assets/logo-complete.svg'
import vuefulgorMark from '../../../assets/logo.svg'

const ui = useUiStore()
const route = useRoute()
const routes = useAdminCore().routes

const isDesktop = ref(false)
let mediaQuery: MediaQueryList | null = null

function onBreakpointChange(e: MediaQueryListEvent) {
  isDesktop.value = e.matches
}

onMounted(() => {
  mediaQuery = window.matchMedia('(min-width: 1024px)')
  isDesktop.value = mediaQuery.matches
  mediaQuery.addEventListener('change', onBreakpointChange)
})

onUnmounted(() => {
  mediaQuery?.removeEventListener('change', onBreakpointChange)
})

const SECTIONS: Record<string, string> = {
  dashboard: 'Main',
  'UI Library': 'System',
}

type SectionItem = { type: 'section'; label: string }
type LinkItem = { type: 'link' } & Route & { path: string }
type GroupItem = { type: 'group' } & Route & { children: Route[] }

const groupedItems = computed<(SectionItem | LinkItem | GroupItem)[]>(() => {
  const items: (SectionItem | LinkItem | GroupItem)[] = []

  routes.forEach((r) => {
    const sectionKey = r.path ?? r.label

    if (SECTIONS[sectionKey]) {
      items.push({ type: 'section', label: SECTIONS[sectionKey] })
    }

    if (r.children?.length) {
      items.push({ type: 'group', ...r, children: r.children })
    } else if (r.path) {
      items.push({ type: 'link', ...r, path: r.path })
    }
  })

  return items
})

const expandedGroups = ref<Set<string>>(new Set())

function groupKey(item: Route): string {
  return item.path ?? item.label
}

function toggleGroup(item: Route) {
  const key = groupKey(item)

  if (expandedGroups.value.has(key)) {
    expandedGroups.value.delete(key)
  } else {
    expandedGroups.value.add(key)
  }

  expandedGroups.value = new Set(expandedGroups.value)
}

function isGroupExpanded(item: Route): boolean {
  return expandedGroups.value.has(groupKey(item))
}

function isGroupActive(item: Route & { children?: Route[] }): boolean {
  return !!item.children?.some((c) => c.path && isActive(c.path))
}

function isActive(path: string) {
  return route.path === `/${path}`
}

routes.forEach((r) => {
  if (r.children?.some((c: Route) => c.path && isActive(c.path))) {
    expandedGroups.value.add(groupKey(r))
  }
})
</script>

<style scoped>
@layer components {
  /* Chevron rotation */
  .sidebar-group-chevron {
    transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .sidebar-group-chevron.is-open {
    transform: rotate(90deg);
  }

  /* Collapse animation via grid-template-rows (0fr -> 1fr) */
  .sidebar-group-children-wrap {
    display: grid;
    grid-template-rows: minmax(0, 0fr);
    overflow: hidden;
    transition: grid-template-rows 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .sidebar-group-children-wrap.is-open {
    grid-template-rows: minmax(0, 1fr);
  }

  .sidebar-group-children {
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
    margin-left: 1.125rem;
    padding-left: 0.625rem;
    padding-top: 2px;
    padding-bottom: 2px;
    border-left: 1px solid var(--color-border);
  }
}
</style>