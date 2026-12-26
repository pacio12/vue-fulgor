<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, useOverlay } from '@vue-fulgor/ui'
import { useAdminLabels } from '../../../composables/useAdminLabels'
import { useUiStore } from '../../../stores/ui'
import AppBrand from './AppBrand.vue'
import AppNav from './AppNav.vue'

type SidebarSlot = (props: { collapsed: boolean }) => unknown

defineSlots<{
  /** The logo, inside its link. */
  brand?: SidebarSlot
  /** Above the navigation. */
  header?: SidebarSlot
  /** Below the navigation, always in view. */
  footer?: SidebarSlot
}>()

const ui = useUiStore()
const labels = useAdminLabels()

// ── Phone menu ────────────────────────────────────────────────────────
const drawerRef = ref<HTMLElement | null>(null)

const { zIndex, wasTopOnPress } = useOverlay({
  open: () => ui.mobileSidebarOpen,
  container: drawerRef,
  modal: true,
  onClose: () => ui.closeMobileSidebar(),
})

function onBackdropClick() {
  if (wasTopOnPress()) ui.closeMobileSidebar()
}

/** Also closes when the link leads to the current page, which is not a navigation. */
function onDrawerClick(event: MouseEvent) {
  if ((event.target as Element).closest('a[href]')) ui.closeMobileSidebar()
}
</script>

<template>
  <!-- Not just hidden on phones: its menus would stay open, and the slots would be rendered twice. -->
  <aside v-if="!ui.isPhone" class="app-sidebar" :class="{ 'app-sidebar--collapsed': ui.sidebarCollapsed }">
    <div class="app-sidebar__brand">
      <AppBrand :collapsed="ui.sidebarCollapsed">
        <template v-if="$slots.brand" #default="scope"><slot name="brand" v-bind="scope" /></template>
      </AppBrand>
    </div>
    <slot name="header" :collapsed="ui.sidebarCollapsed" />
    <AppNav :collapsed="ui.sidebarCollapsed" />
    <slot name="footer" :collapsed="ui.sidebarCollapsed" />
  </aside>

  <Teleport to="body">
    <Transition name="app-drawer">
      <div v-if="ui.mobileSidebarOpen" class="app-drawer" :style="{ zIndex }" @click.self="onBackdropClick">
        <div
          ref="drawerRef"
          class="app-drawer__panel"
          role="dialog"
          aria-modal="true"
          :aria-label="labels.menu"
          tabindex="-1"
          @click="onDrawerClick"
        >
          <div class="app-sidebar__brand">
            <AppBrand>
              <template v-if="$slots.brand" #default="scope"><slot name="brand" v-bind="scope" /></template>
            </AppBrand>
            <UiButton
              variant="ghost"
              icon="x"
              class="app-drawer__close"
              :aria-label="labels.closeMenu"
              @click="ui.closeMobileSidebar()"
            />
          </div>
          <slot name="header" :collapsed="false" />
          <AppNav />
          <slot name="footer" :collapsed="false" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
@layer components {
  /* Everything inside, slots included: the sidebar can be dark in a light theme. */
  .app-sidebar,
  .app-drawer__panel { --vf-color-focus: var(--vf-sidebar-focus); }

  .app-sidebar {
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    width: var(--vf-sidebar-width);
    height: 100vh;
    height: 100dvh;
    background: var(--vf-sidebar-bg);
    color: var(--vf-sidebar-text-strong);
    font-family: var(--vf-font-sans);
    transition: width var(--vf-duration-base) var(--vf-ease);
  }

  .app-sidebar--collapsed { width: var(--vf-sidebar-width-collapsed); }

  .app-sidebar__brand {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    height: 4.5rem;
    padding: 0 1.375rem;
    overflow: hidden;
  }

  .app-sidebar--collapsed .app-sidebar__brand {
    justify-content: center;
    padding: 0;
  }

  /* Phone menu, in place of the sidebar */
  .app-drawer {
    position: fixed;
    inset: 0;
    background: var(--vf-color-overlay);
  }

  .app-drawer__panel {
    display: flex;
    flex-direction: column;
    width: min(17.5rem, calc(100% - 3rem));
    height: 100%;
    background: var(--vf-sidebar-bg);
    color: var(--vf-sidebar-text-strong);
    font-family: var(--vf-font-sans);
    outline: none;
  }

  .app-drawer__close {
    margin-right: -0.75rem;
    color: var(--vf-sidebar-text);
  }

  .app-drawer-enter-active,
  .app-drawer-leave-active { transition: opacity var(--vf-duration-base) var(--vf-ease); }

  .app-drawer-enter-active .app-drawer__panel,
  .app-drawer-leave-active .app-drawer__panel {
    transition: transform var(--vf-duration-base) var(--vf-ease);
  }

  .app-drawer-enter-from,
  .app-drawer-leave-to { opacity: 0; }

  .app-drawer-enter-from .app-drawer__panel,
  .app-drawer-leave-to .app-drawer__panel { transform: translateX(-100%); }
}
</style>
