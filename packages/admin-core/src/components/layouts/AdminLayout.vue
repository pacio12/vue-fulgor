<template>
  <div class="min-h-screen bg-[var(--color-bg)] font-vf-sans text-[var(--color-text)]">
    <transition name="fade">
      <div
          v-if="ui.mobileSidebarOpen"
          class="fixed inset-0 z-vf-drawer bg-vf-overlay lg:hidden"
          @click="ui.closeMobileSidebar()"
      />
    </transition>

    <div class="flex min-h-screen">
      <AppSidebar />

      <div class="flex min-w-0 flex-1 flex-col">
        <AppTopbar :title="pageTitle" />

        <main class="flex-1 p-4 sm:p-6">
          <RouterView />
          <UiToastViewport />
          <UiConfirmDialogHost />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import {UiToastViewport} from "@vue-fulgor/ui";
import {UiConfirmDialogHost} from "@vue-fulgor/ui";
import { useUiStore } from '../../stores/ui';
import AppSidebar from './partials/AppSidebar.vue'
import AppTopbar from './partials/AppTopbar.vue'

const route = useRoute()
const ui = useUiStore()

const pageTitle = computed(() => {
  return typeof route.meta.title === 'string' ? route.meta.title : 'Admin'
})

onMounted(() => {
  ui.initTheme()
})
</script>

<style scoped>
@layer components {
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 200ms ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
}
</style>