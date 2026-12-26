<template>
  <div class="sticky top-0 z-vf-sticky">

    <!-- Top row: navigation + title + actions -->
    <header class="flex h-16 items-center gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6">

      <!-- Burger mobile -->
      <button
          v-show="!isDesktop"
          class="topbar-icon-btn"
          @click="ui.toggleMobileSidebar()"
          aria-label="Open menu"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>

      <!-- Title -->
      <h1 class="min-w-0 flex-1 truncate text-base font-semibold text-[var(--color-text)] leading-tight">
        {{ title }}
      </h1>

      <!-- Right-side actions -->
      <div class="flex items-center gap-2 flex-shrink-0">

        <!-- Search -->
        <button class="topbar-search hidden sm:flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.4"/>
            <path d="M10.5 10.5L13.5 13.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
          <span class="text-xs">Search</span>
          <kbd class="topbar-kbd">⌘K</kbd>
        </button>

        <div class="topbar-divider hidden sm:block" />

        <!-- Theme toggle -->
        <ThemeToggle />

        <!-- Notifications -->
        <button class="topbar-icon-btn topbar-notif-btn" aria-label="Notifications">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 2a5 5 0 0 1 5 5v2.5l1.5 2H2.5L4 9.5V7a5 5 0 0 1 5-5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M7 14.5a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
          <span class="topbar-notif-dot" />
        </button>
      </div>
    </header>

    <!-- Breadcrumb bar -->
    <div class="breadcrumb-bar border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6">
      <AppBreadcrumbs />
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import AppBreadcrumbs from './AppBreadcrumbs.vue'
import { useUiStore } from '../../../stores/ui'
import ThemeToggle from '../../base/ThemeToggle.vue'

defineProps<{
  title: string
}>()

const ui = useUiStore()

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
</script>

<style scoped>
@layer components {
  .topbar-icon-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text-muted);
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
    flex-shrink: 0;
  }

  .topbar-icon-btn:hover {
    background: var(--color-bg);
    color: var(--color-text);
    border-color: color-mix(in oklch, var(--color-primary) 30%, var(--color-border));
  }

  .topbar-search {
    padding: 0 12px;
    height: 36px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--color-border);
    background: var(--color-bg);
    cursor: text;
  }

  .topbar-search:hover {
    border-color: color-mix(in oklch, var(--color-primary) 40%, var(--color-border));
    background: var(--color-surface);
  }

  .topbar-kbd {
    display: inline-flex;
    align-items: center;
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    font-size: 10px;
    font-family: var(--font-sans);
    color: var(--color-text-muted);
    line-height: 1.6;
  }

  .topbar-divider {
    width: 1px;
    height: 20px;
    background: var(--color-border);
    flex-shrink: 0;
  }

  .topbar-notif-btn {
    position: relative;
  }

  .topbar-notif-dot {
    position: absolute;
    top: 7px;
    right: 7px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--color-error);
    border: 1.5px solid var(--color-surface);
  }

  .breadcrumb-bar {
    display: flex;
    align-items: center;
    min-height: 2.5rem;
    padding-top: 0.375rem;
    padding-bottom: 0.375rem;
  }
}
</style>