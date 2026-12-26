import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { h, nextTick, type Slots } from 'vue'
import { createMemoryHistory, RouterView } from 'vue-router'
import { vi } from 'vitest'
import AdminLayout from './components/layouts/AdminLayout.vue'
import { createAdminCore } from './core/createAdminCore'
import type { AdminCoreOptions } from './core/options'

/** Answers media queries as a window of this width; the returned function resizes it. */
export function mockWindow(width: number, { dark = false } = {}) {
  const lists = new Set<{ update: () => void }>()
  let current = { width, dark }

  const test = (query: string) => {
    if (query.includes('prefers-color-scheme')) return current.dark
    return current.width <= Number(query.match(/max-width: ([\d.]+)px/)![1])
  }

  vi.stubGlobal('matchMedia', (query: string) => {
    const listeners = new Set<(event: { matches: boolean }) => void>()
    let matches = test(query)
    lists.add({
      update() {
        if (test(query) === matches) return
        matches = !matches
        listeners.forEach((listener) => listener({ matches }))
      },
    })
    return {
      matches,
      addEventListener: (_: string, listener: (event: { matches: boolean }) => void) => listeners.add(listener),
    }
  })

  return (next: Partial<typeof current>) => {
    current = { ...current, ...next }
    lists.forEach((list) => list.update())
  }
}

export async function settle() {
  for (let index = 0; index < 5; index++) await nextTick()
}

const page = (text: string) => ({ render: () => h('h1', text) })

export const routes: AdminCoreOptions['routes'] = [
  { path: 'home', component: page('Welcome'), meta: { title: 'Home', icon: 'house' } },
  { path: 'users', component: page('Users'), meta: { title: 'Users', section: 'People' } },
  { path: 'users/:id', component: page('User'), meta: { title: 'User' } },
  {
    path: 'settings',
    meta: { title: 'Settings', section: 'System', icon: 'settings' },
    children: [
      { path: 'profile', component: page('Profile'), meta: { title: 'Profile' } },
      {
        path: 'team',
        meta: { title: 'Team' },
        children: [{ path: 'roles', component: page('Roles'), meta: { title: 'Roles' } }],
      },
    ],
  },
  { path: 'teams', component: page('Teams'), meta: { title: 'Teams', section: 'People' } },
]

/** The whole application, with the real router and layout. */
export async function mountAdmin(
  path = '/home',
  options: Partial<AdminCoreOptions> = {},
  slots: Record<string, Slots[string]> = {},
) {
  const admin = createAdminCore({
    history: createMemoryHistory(),
    homePath: 'home',
    masterLayout: { render: () => h(AdminLayout, null, slots) },
    routes,
    ...options,
  })
  await admin.router.push(path)

  const wrapper = mount(RouterView, {
    attachTo: document.body,
    global: { plugins: [createPinia(), admin], stubs: { transition: false } },
  })
  await settle()
  return { wrapper, router: admin.router }
}
