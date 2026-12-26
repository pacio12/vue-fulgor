import { defineStore } from 'pinia'
import { computed, hasInjectionContext, inject, ref, watch } from 'vue'
import { useMediaQuery } from '../composables/useMediaQuery'
import { adminCoreKey } from '../core/context'
import type { AdminTheme } from '../core/options'

const themes: readonly AdminTheme[] = ['light', 'dark', 'system']
const storageKey = 'theme'

/** The storage can be unavailable: the choice then lasts until the page is reloaded. */
function readTheme() {
  try {
    return themes.find((theme) => theme === localStorage.getItem(storageKey))
  } catch {
    return undefined
  }
}

function saveTheme(theme: AdminTheme) {
  try {
    localStorage.setItem(storageKey, theme)
  } catch {
    // Nothing to do.
  }
}

export const useUiStore = defineStore('vue-fulgor-ui', () => {
  const options = hasInjectionContext() ? inject(adminCoreKey, null)?.options : undefined

  // ── Sidebar ─────────────────────────────────────────────────────────
  // Same widths as in the styles of the layout.
  const isPhone = useMediaQuery('(max-width: 767.98px)')
  const isNarrow = useMediaQuery('(max-width: 1099.98px)')

  // One choice for each range, so that a narrow window does not change the wide one.
  const collapsedWhenWide = ref(options?.sidebar?.collapsed ?? false)
  const collapsedWhenNarrow = ref(true)

  const sidebarCollapsed = computed({
    get: () => (isNarrow.value ? collapsedWhenNarrow.value : collapsedWhenWide.value),
    set: (collapsed) => {
      const choice = isNarrow.value ? collapsedWhenNarrow : collapsedWhenWide
      choice.value = collapsed
    },
  })

  /** The menu that replaces the sidebar on phones. */
  const mobileSidebarOpen = ref(false)

  // Its button is gone, and the sidebar is back.
  watch(isPhone, (phone) => {
    if (!phone) mobileSidebarOpen.value = false
  })

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function toggleMobileSidebar() {
    mobileSidebarOpen.value = !mobileSidebarOpen.value
  }

  function closeMobileSidebar() {
    mobileSidebarOpen.value = false
  }

  // ── Theme ───────────────────────────────────────────────────────────
  const theme = ref<AdminTheme>(options?.defaultTheme ?? 'system')
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  /** The theme shown, with `system` resolved. */
  const resolvedTheme = computed(() => {
    if (theme.value !== 'system') return theme.value
    return prefersDark.value ? 'dark' : 'light'
  })
  let isThemeApplied = false

  function applyTheme() {
    if (typeof document === 'undefined') return
    isThemeApplied = true
    document.documentElement.setAttribute('data-theme', resolvedTheme.value)
  }

  // `system` changes with the preference of the device.
  watch(resolvedTheme, () => {
    if (isThemeApplied) applyTheme()
  })

  function setTheme(next: AdminTheme) {
    theme.value = next
    saveTheme(next)
    applyTheme()
  }

  function toggleTheme() {
    setTheme(themes[(themes.indexOf(theme.value) + 1) % themes.length]!)
  }

  /** Applies the saved theme and follows its changes. `AdminLayout` already calls it. */
  function initTheme() {
    theme.value = readTheme() ?? theme.value
    applyTheme()
  }

  return {
    isPhone,
    sidebarCollapsed,
    mobileSidebarOpen,
    theme,
    resolvedTheme,
    toggleSidebar,
    toggleMobileSidebar,
    closeMobileSidebar,
    setTheme,
    toggleTheme,
    initTheme,
  }
})
