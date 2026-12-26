import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mockWindow } from '../test-utils'
import { useUiStore } from './ui'

const shownTheme = () => document.documentElement.getAttribute('data-theme')

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})
afterEach(() => vi.unstubAllGlobals())

describe('sidebar', () => {
  it('collapses in a narrow window and keeps the choice of each width', async () => {
    const resize = mockWindow(1400)
    const ui = useUiStore()
    expect(ui.sidebarCollapsed).toBe(false)

    resize({ width: 1000 })
    expect(ui.sidebarCollapsed).toBe(true)
    ui.toggleSidebar()
    expect(ui.sidebarCollapsed).toBe(false)

    resize({ width: 1400 })
    ui.toggleSidebar()
    expect(ui.sidebarCollapsed).toBe(true)
    resize({ width: 1000 })
    expect(ui.sidebarCollapsed).toBe(false)
  })

  it('closes the phone menu when the sidebar comes back', async () => {
    const resize = mockWindow(400)
    const ui = useUiStore()
    ui.toggleMobileSidebar()
    resize({ width: 1400 })
    await nextTick()
    expect(ui.mobileSidebarOpen).toBe(false)
  })
})

describe('theme', () => {
  it('follows the device until the user chooses', async () => {
    const setDevice = mockWindow(1400, { dark: true })
    const ui = useUiStore()
    ui.initTheme()
    expect(shownTheme()).toBe('dark')

    setDevice({ dark: false })
    await nextTick()
    expect(shownTheme()).toBe('light')

    ui.setTheme('dark')
    expect(shownTheme()).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    setDevice({ dark: true })
    setDevice({ dark: false })
    await nextTick()
    expect(shownTheme()).toBe('dark')
  })

  it('ignores a saved value that is not a theme', () => {
    mockWindow(1400)
    localStorage.setItem('theme', 'purple')
    const ui = useUiStore()
    ui.initTheme()
    expect(ui.theme).toBe('system')
  })

  it('works without storage and without media queries', () => {
    vi.stubGlobal('matchMedia', undefined)
    vi.stubGlobal('localStorage', undefined)
    const ui = useUiStore()
    ui.initTheme()
    ui.toggleTheme()
    expect(shownTheme()).toBe('light')
  })
})
