<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, toValue } from 'vue'
import { UiButton } from '@vue-fulgor/ui'
import { useAdminCore } from '../../../composables/useAdminCore'
import { useAdminLabels } from '../../../composables/useAdminLabels'
import { useUiStore } from '../../../stores/ui'
import ThemeToggle from '../../base/ThemeToggle.vue'
import AppBrand from './AppBrand.vue'
import AppBreadcrumbs from './AppBreadcrumbs.vue'

defineSlots<{
  /** The logo shown on phones, inside its link. */
  brand?: (props: { collapsed: boolean }) => unknown
  /** Before the buttons on the right. */
  actions?: () => unknown
}>()

const { options } = useAdminCore()
const { search, notifications } = options
const labels = useAdminLabels()
const ui = useUiStore()

const unread = computed(() => toValue(notifications?.count) ?? 0)

// ── Search shortcut ───────────────────────────────────────────────────
const hasShortcut = Boolean(search && search.shortcut !== false)
const isApple = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

function onKeydown(event: KeyboardEvent) {
  const isModified = isApple ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey
  if (!isModified || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return
  if (event.defaultPrevented || event.repeat) return
  event.preventDefault()
  search?.onOpen()
}

onMounted(() => {
  if (hasShortcut) document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header class="app-topbar">
    <div v-if="ui.isPhone" class="app-topbar__phone">
      <UiButton
        variant="ghost"
        icon="menu"
        :aria-label="labels.openMenu"
        aria-haspopup="dialog"
        :aria-expanded="ui.mobileSidebarOpen"
        @click="ui.toggleMobileSidebar()"
      />
      <AppBrand collapsed>
        <template v-if="$slots.brand" #default="scope"><slot name="brand" v-bind="scope" /></template>
      </AppBrand>
    </div>

    <UiButton
      v-else
      variant="ghost"
      icon="panelLeft"
      :aria-label="labels.toggleSidebar"
      :aria-expanded="!ui.sidebarCollapsed"
      @click="ui.toggleSidebar()"
    />

    <AppBreadcrumbs v-if="options.showBreadcrumbs !== false" class="app-topbar__breadcrumbs" />

    <div class="app-topbar__actions">
      <slot name="actions" />

      <template v-if="search">
        <UiButton
          variant="secondary"
          icon="search"
          class="app-topbar__search"
          :aria-keyshortcuts="hasShortcut ? (isApple ? 'Meta+K' : 'Control+K') : undefined"
          @click="search.onOpen()"
        >
          <span class="app-topbar__search-text">{{ labels.search }}</span>
          <kbd v-if="hasShortcut" class="app-topbar__shortcut" aria-hidden="true">{{ isApple ? '⌘K' : 'Ctrl K' }}</kbd>
        </UiButton>
        <UiButton
          variant="ghost"
          icon="search"
          class="app-topbar__search-icon"
          :aria-label="labels.search"
          @click="search.onOpen()"
        />
      </template>

      <ThemeToggle />

      <div v-if="notifications" class="app-topbar__notifications">
        <UiButton
          variant="ghost"
          icon="bell"
          :aria-label="labels.notifications(unread)"
          @click="notifications.onOpen()"
        />
        <span v-if="unread > 0" class="app-topbar__dot" />
      </div>
    </div>
  </header>
</template>

<style scoped>
@layer components {
  .app-topbar {
    position: sticky;
    top: 0;
    z-index: var(--vf-z-sticky);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: var(--vf-topbar-height);
    padding: 0 1.25rem 0 0.75rem;
    border-bottom: 1px solid var(--vf-color-border);
    background: var(--vf-color-surface);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
  }

  .app-topbar__breadcrumbs { flex: 1; }

  .app-topbar__actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.5rem;
    margin-left: auto;
  }

  .app-topbar__phone {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .app-topbar__search {
    width: 13.75rem;
    padding-inline: 0.625rem;
    color: var(--vf-color-text-muted);
  }

  .app-topbar__search-text {
    flex: 1;
    font-weight: var(--vf-font-weight-regular);
    text-align: left;
  }

  .app-topbar__shortcut {
    font-family: var(--vf-font-mono);
    font-size: var(--vf-text-xs);
  }

  .app-topbar__search-icon { display: none; }

  .app-topbar__notifications { position: relative; }

  .app-topbar__dot {
    position: absolute;
    top: calc(50% - 0.6875rem);
    left: calc(50% + 0.1875rem);
    width: 0.4375rem;
    height: 0.4375rem;
    border-radius: var(--vf-radius-full);
    background: var(--vf-color-danger);
    pointer-events: none;
  }

  /* Same widths as in the ui store */
  @media (max-width: 1099.98px) {
    .app-topbar__search { display: none; }
    .app-topbar__search-icon { display: inline-flex; }
  }

  @media (max-width: 767.98px) {
    .app-topbar { padding-inline: 0.5rem; }
    .app-topbar__actions { gap: 0.125rem; }
  }
}
</style>
