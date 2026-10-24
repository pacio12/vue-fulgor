import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
    const sidebarCollapsed = ref(false)
    const mobileSidebarOpen = ref(false)
    const theme = ref<'light' | 'dark' | 'system'>('system')

    // Listener per reagire ai cambi di preferenza del sistema quando si è in modalità 'system'
    let systemMediaQuery: MediaQueryList | null = null

    function applyTheme(t: 'light' | 'dark' | 'system') {
        if (t === 'system') {
            if (!systemMediaQuery) {
                systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
                systemMediaQuery.addEventListener('change', onSystemThemeChange)
            }
            const resolved = systemMediaQuery.matches ? 'dark' : 'light'
            document.documentElement.setAttribute('data-theme', resolved)
        } else {
            if (systemMediaQuery) {
                systemMediaQuery.removeEventListener('change', onSystemThemeChange)
                systemMediaQuery = null
            }
            document.documentElement.setAttribute('data-theme', t)
        }
    }

    function onSystemThemeChange(e: MediaQueryListEvent) {
        document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light')
    }

    function toggleSidebar() {
        sidebarCollapsed.value = !sidebarCollapsed.value
    }

    function toggleMobileSidebar() {
        mobileSidebarOpen.value = !mobileSidebarOpen.value
    }

    function closeMobileSidebar() {
        mobileSidebarOpen.value = false
    }

    function toggleTheme() {
        const cycle: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system']
        const next = cycle[(cycle.indexOf(theme.value) + 1) % cycle.length]
        theme.value = next
        localStorage.setItem('theme', next)
        applyTheme(next)
    }

    function initTheme() {
        const saved = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null
        theme.value = saved ?? 'system'
        applyTheme(theme.value)
    }

    return {
        sidebarCollapsed,
        mobileSidebarOpen,
        theme,
        toggleSidebar,
        toggleMobileSidebar,
        closeMobileSidebar,
        toggleTheme,
        initTheme,
    }
})