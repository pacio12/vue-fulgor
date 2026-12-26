<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { isNavigationFailure, NavigationFailureType, RouterView, useRoute, useRouter } from 'vue-router'
import { UiConfirmDialogHost, UiToastViewport } from '@vue-fulgor/ui'
import { useAdminCore } from '../../composables/useAdminCore'
import { useAdminLabels } from '../../composables/useAdminLabels'
import { getPageTitle } from '../../core/page'
import { useUiStore } from '../../stores/ui'
import AppSidebar from './partials/AppSidebar.vue'
import AppTopbar from './partials/AppTopbar.vue'

type CollapsibleSlot = (props: { collapsed: boolean }) => unknown

const slots = defineSlots<{
  /** Replaces the logo in the sidebar, in the phone menu and in the top bar of phones. */
  brand?: CollapsibleSlot
  /** Between the logo and the navigation. */
  'sidebar-header'?: CollapsibleSlot
  /** Below the navigation, for example the account of the user. */
  'sidebar-footer'?: CollapsibleSlot
  /** Before the buttons of the top bar. */
  'topbar-actions'?: () => unknown
}>()

const ui = useUiStore()
const labels = useAdminLabels()
const route = useRoute()
const context = useAdminCore()

// Before the first render, so that the page does not flash in the other theme.
ui.initTheme()

const mainRef = ref<HTMLElement | null>(null)
/** Read by screen readers when the focus arrives. */
const pageTitle = computed(() => getPageTitle(route, context))

function focusMain() {
  mainRef.value?.focus({ preventScroll: true })
}

/** The browser moves the focus to the top of a new page: a client-side router has to do it. */
const stopListening = useRouter().afterEach(async (to, from, failure) => {
  const isDuplicated = isNavigationFailure(failure, NavigationFailureType.duplicated)
  if (isNavigationFailure(failure) && !isDuplicated) return
  // Even on the same page: the user has chosen.
  ui.closeMobileSidebar()
  if (to.path === from.path) return

  // The menu gives the focus back to its button first.
  await nextTick()
  // The page may have focused one of its fields, or be a tab that was already there.
  if (!mainRef.value?.contains(document.activeElement)) focusMain()
})

// Phones and wide windows have different navigations: the focus may be in the one that goes away.
watch(
  () => ui.isPhone,
  async () => {
    if (document.activeElement === document.body) return
    await nextTick()
    if (document.activeElement === document.body) focusMain()
  },
)

onBeforeUnmount(() => {
  stopListening()
  ui.closeMobileSidebar()
})
</script>

<template>
  <div class="admin-layout">
    <!-- Not followed: with a hash history it would be a navigation. -->
    <a href="#main" class="admin-layout__skip" @click.prevent="focusMain">{{ labels.skipToContent }}</a>

    <AppSidebar>
      <template v-if="slots.brand" #brand="scope"><slot name="brand" v-bind="scope" /></template>
      <template v-if="slots['sidebar-header']" #header="scope">
        <slot name="sidebar-header" v-bind="scope" />
      </template>
      <template v-if="slots['sidebar-footer']" #footer="scope">
        <slot name="sidebar-footer" v-bind="scope" />
      </template>
    </AppSidebar>

    <div class="admin-layout__panel">
      <AppTopbar class="admin-layout__topbar">
        <template v-if="slots.brand" #brand="scope"><slot name="brand" v-bind="scope" /></template>
        <template v-if="slots['topbar-actions']" #actions><slot name="topbar-actions" /></template>
      </AppTopbar>

      <main ref="mainRef" class="admin-layout__main" tabindex="-1" :aria-label="pageTitle">
        <RouterView />
      </main>
    </div>

    <UiToastViewport :label="labels.toasts" :close-label="labels.close" />
    <UiConfirmDialogHost :labels="{ close: labels.close }" />
  </div>
</template>

<style scoped>
@layer components {
  /* What the browser scrolls to, such as a focused field, stays out of the top bar. */
  :global(html:has(.admin-layout)) {
    scroll-padding-top: calc(var(--vf-topbar-height) + 1rem);
  }

  .admin-layout {
    display: flex;
    min-height: 100vh;
    min-height: 100dvh;
    background: var(--vf-sidebar-bg);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
  }

  /* Not clipped: the window scrolls, in both directions when the content is too wide. */
  .admin-layout__panel {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    margin: 0.5rem 0.5rem 0.5rem 0;
    border: 1px solid var(--vf-color-border);
    border-radius: var(--vf-radius-lg);
    background: var(--vf-color-bg);
  }

  .admin-layout__topbar {
    border-radius: calc(var(--vf-radius-lg) - 1px) calc(var(--vf-radius-lg) - 1px) 0 0;
  }

  .admin-layout__main {
    flex: 1;
    min-width: 0;
    padding: 1.75rem;
    outline: none;
  }

  .admin-layout__skip {
    position: fixed;
    top: 0.5rem;
    left: 0.5rem;
    z-index: var(--vf-z-toast);
    padding: 0.5rem 0.875rem;
    border-radius: var(--vf-radius-md);
    background: var(--vf-color-primary);
    color: var(--vf-color-on-primary);
    font-size: var(--vf-text-md);
    font-weight: var(--vf-font-weight-medium);
  }

  /* Shown above the sidebar */
  .admin-layout__skip:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-sidebar-focus);
    outline-offset: var(--vf-focus-offset);
  }

  .admin-layout__skip:not(:focus) {
    opacity: 0;
    transform: translateY(-200%);
    pointer-events: none;
  }

  /* Same width as in the ui store */
  @media (max-width: 767.98px) {
    .admin-layout__panel {
      margin: 0;
      border: 0;
      border-radius: 0;
    }

    .admin-layout__topbar { border-radius: 0; }

    .admin-layout__main { padding: 1rem; }
  }
}
</style>
