import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, ref } from 'vue'
import { mockWindow, mountAdmin, routes, settle } from '../../test-utils'

// Runs after the unmount: jsdom never ends the leave transitions of teleported panels.
afterEach(() => document.body.replaceChildren())
enableAutoUnmount(afterEach)

beforeEach(() => {
  localStorage.clear()
  mockWindow(1400)
})
afterEach(() => vi.unstubAllGlobals())

const find = (selector: string) => document.querySelector<HTMLElement>(selector)
const findAll = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]
const texts = (selector: string) => findAll(selector).map((element) => element.textContent!.trim())
const button = (name: string) =>
  findAll('button').find((element) => (element.getAttribute('aria-label') ?? element.textContent!.trim()) === name)
const drawer = () => find('[role="dialog"][aria-label="Menu"]')

async function click(element: HTMLElement | null | undefined) {
  element!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  element!.click()
  await settle()
}

describe('sidebar', () => {
  it('lists the routes by section, each section once', async () => {
    await mountAdmin()
    expect(texts('aside .app-nav__heading')).toEqual(['People', 'System'])
    expect(texts('aside .app-nav__section:nth-child(2) .app-nav__label')).toEqual(['Users', 'Teams'])
  })

  it('marks the current page, and the entry a detail page belongs to', async () => {
    const { router } = await mountAdmin('/users')
    expect(find('aside [aria-current="page"]')!.textContent).toBe('Users')

    await router.push('/users/42')
    await settle()
    expect(find('aside [aria-current="page"]')).toBeNull()
    expect(find('aside [aria-current="true"]')!.textContent).toBe('Users')
  })

  it('opens the groups that hold the current page, at every level', async () => {
    const { router } = await mountAdmin('/home')
    expect(button('Settings')!.getAttribute('aria-expanded')).toBe('false')

    await router.push('/settings/team/roles')
    await settle()
    expect(button('Settings')!.getAttribute('aria-expanded')).toBe('true')
    expect(button('Team')!.getAttribute('aria-expanded')).toBe('true')
    expect(find('aside [aria-current="page"]')!.getAttribute('href')).toBe('/settings/team/roles')

    await click(button('Settings'))
    expect(button('Settings')!.getAttribute('aria-expanded')).toBe('false')
  })

  it('collapsed, names its links and opens the groups in a menu', async () => {
    const { router } = await mountAdmin('/home', { sidebar: { collapsed: true } })
    expect(find('aside a[href="/users"]')!.getAttribute('aria-label')).toBe('Users')
    expect(button('Toggle sidebar')!.getAttribute('aria-expanded')).toBe('false')

    await click(button('Settings'))
    expect(texts('[role="menuitem"]')).toEqual(['Profile', 'Roles'])
    await click(findAll('[role="menuitem"]')[1])
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/settings/team/roles'))
    expect(button('Settings')!.getAttribute('aria-expanded')).toBe('false')

    await click(button('Toggle sidebar'))
    expect(button('Toggle sidebar')!.getAttribute('aria-expanded')).toBe('true')
    expect(button('Settings')!.getAttribute('aria-expanded')).toBe('true')
  })

  it('shows and hides entries while the application runs', async () => {
    const isAdmin = ref(false)
    const page = { render: () => h('h1', 'Page') }
    const group = (path: string) => ({
      path,
      meta: { title: path },
      children: [{ path: 'list', component: page, meta: { title: `${path} list` } }],
    })
    const audit = group('audit')
    await mountAdmin('/home', {
      routes: [
        { path: 'home', component: page, meta: { title: 'Home' } },
        { ...audit, meta: { ...audit.meta, sidebar: () => isAdmin.value } },
        group('orders'),
        group('stock'),
      ],
    })
    expect(button('audit')).toBeUndefined()
    await click(button('orders'))

    isAdmin.value = true
    await settle()
    // The groups the user opened are still the same ones.
    const expanded = ['audit', 'orders', 'stock'].map((name) => button(name)!.getAttribute('aria-expanded'))
    expect(expanded).toEqual(['false', 'true', 'false'])

    isAdmin.value = false
    await settle()
    expect(button('audit')).toBeUndefined()
    expect(button('orders')!.getAttribute('aria-expanded')).toBe('true')
  })

  it('follows the language of titles and sections, without closing the groups', async () => {
    const italian = ref(false)
    const page = { render: () => h('h1', 'Page') }
    await mountAdmin('/home', {
      routes: [
        { path: 'home', component: page, meta: { title: 'Home' } },
        {
          path: 'settings',
          meta: { title: () => (italian.value ? 'Impostazioni' : 'Settings'), section: () => (italian.value ? 'Sistema' : 'System') },
          children: [{ path: 'team', component: page, meta: { title: 'Team' } }],
        },
      ],
    })
    await click(button('Settings'))

    italian.value = true
    await settle()
    expect(texts('aside .app-nav__heading')).toEqual(['Sistema'])
    expect(button('Impostazioni')!.getAttribute('aria-expanded')).toBe('true')
  })

  it('accepts names, props and components as icons', async () => {
    const Custom = { name: 'house', render: () => h('svg', { class: 'custom' }) }
    await mountAdmin('/home', {
      routes: [
        { path: 'home', component: Custom, meta: { title: 'A', icon: 'house' } },
        { path: 'b', component: Custom, meta: { title: 'B', icon: { name: 'house', size: 12 } } },
        { path: 'c', component: Custom, meta: { title: 'C', icon: Custom } },
      ],
    })
    const [name, props, component] = findAll('aside .app-nav__link svg')
    expect(name!.getAttribute('width')).toBe('18')
    expect(props!.getAttribute('width')).toBe('12')
    expect(component!.classList).toContain('custom')
    expect(component!.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('phone menu', () => {
  beforeEach(() => mockWindow(390))

  async function open(path?: string) {
    const result = await mountAdmin(path)
    button('Open menu')!.focus()
    await click(button('Open menu'))
    return result
  }

  it('holds the focus and gives it back', async () => {
    await open()
    expect(drawer()!.contains(document.activeElement)).toBe(true)
    expect(document.documentElement.style.overflow).toBe('hidden')

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle()
    expect(document.activeElement).toBe(button('Open menu'))
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('closes on a press beside it, not inside', async () => {
    await open()
    await click(drawer())
    expect(button('Open menu')!.getAttribute('aria-expanded')).toBe('true')
    await click(drawer()!.parentElement)
    expect(button('Open menu')!.getAttribute('aria-expanded')).toBe('false')
  })

  it('closes on navigation and moves the focus to the page', async () => {
    const { router } = await open()
    await click(drawer()!.querySelector<HTMLElement>('a[href="/users"]'))
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/users'))
    await settle()
    expect(button('Open menu')!.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(find('main'))
  })

  it('replaces the sidebar, so that each slot is rendered once', async () => {
    const resize = mockWindow(390)
    await mountAdmin('/home', {}, { brand: (scope: { collapsed: boolean }) => [h('i', { class: 'logo' }, String(scope.collapsed))] })
    expect(texts('.logo')).toEqual(['true'])

    button('Open menu')!.focus()
    resize({ width: 1400 })
    await settle()
    expect(texts('.logo')).toEqual(['false'])
    expect(document.activeElement).toBe(find('main'))
  })

  it('closes when a menu inside it leads to the current page', async () => {
    const { router } = await open('/home')
    await router.push('/home')
    await settle()
    expect(button('Open menu')!.getAttribute('aria-expanded')).toBe('false')
  })

  it('closes on a link to the current page too', async () => {
    await open('/home')
    await click(drawer()!.querySelector<HTMLElement>('.app-brand'))
    expect(button('Open menu')!.getAttribute('aria-expanded')).toBe('false')
  })
})

describe('navigation', () => {
  it('moves the focus to the page, named after its title', async () => {
    const { router } = await mountAdmin('/home')
    expect(document.activeElement).toBe(document.body)

    find('aside a[href="/users"]')!.focus()
    await router.push('/users')
    await settle()
    expect(document.activeElement).toBe(find('main'))
    expect(find('main')!.getAttribute('aria-label')).toBe('Users')
  })

  it('leaves the focus alone when only the query changes or the page takes it', async () => {
    const Field = { mounted: () => find('#field')!.focus(), render: () => h('input', { id: 'field' }) }
    const { router } = await mountAdmin('/home', {
      routes: [...routes, { path: 'form', component: Field }],
    })
    const link = find('aside a[href="/users"]')!
    link.focus()
    await router.push('/home?tab=2')
    await settle()
    expect(document.activeElement).toBe(link)

    await router.push('/form')
    await settle()
    expect(document.activeElement!.id).toBe('field')
  })

  it('has a link to skip to the content, without changing the address', async () => {
    const { router } = await mountAdmin('/home')
    await click(find('a[href="#main"]'))
    expect(document.activeElement).toBe(find('main'))
    expect(router.currentRoute.value.fullPath).toBe('/home')
  })
})

describe('options', () => {
  it('shows search and notifications only when configured', async () => {
    await mountAdmin()
    expect(findAll('header button').map((element) => element.getAttribute('aria-label'))).toEqual([
      'Toggle sidebar',
      'Switch to light theme',
    ])
  })

  it('opens the search with its button and the shortcut', async () => {
    const onOpen = vi.fn()
    await mountAdmin('/home', { search: { onOpen } })
    await click(button('Search'))
    expect(onOpen).toHaveBeenCalledTimes(1)

    const press = (init: KeyboardEventInit) => {
      const event = new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true, ...init })
      document.body.dispatchEvent(event)
      return event
    }
    expect(press({}).defaultPrevented).toBe(false)
    // jsdom does not run on an Apple platform.
    expect(press({ ctrlKey: true }).defaultPrevented).toBe(true)
    expect(onOpen).toHaveBeenCalledTimes(2)
  })

  it('counts the unread notifications', async () => {
    const count = ref(3)
    const onOpen = vi.fn()
    await mountAdmin('/home', { notifications: { onOpen, count } })
    await click(button('Notifications, 3 unread'))
    expect(onOpen).toHaveBeenCalledOnce()

    count.value = 0
    await settle()
    expect(button('Notifications')).toBeDefined()
    expect(find('.app-topbar__dot')).toBeNull()
  })

  it('themes the page of unknown addresses, outside the layout', async () => {
    document.documentElement.removeAttribute('data-theme')
    await mountAdmin('/missing', { includeNotFoundRoute: true, defaultTheme: 'dark' })
    expect(find('h1')!.textContent).toBe('Page not found')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('hides the breadcrumbs', async () => {
    await mountAdmin('/home', { showBreadcrumbs: false })
    expect(find('nav[aria-label="Breadcrumbs"]')).toBeNull()
  })

  it('takes the initial theme, unless one was saved', async () => {
    const { wrapper } = await mountAdmin('/home', { defaultTheme: 'dark' })
    expect(document.documentElement.dataset.theme).toBe('dark')
    wrapper.unmount()

    localStorage.setItem('theme', 'light')
    await mountAdmin('/home', { defaultTheme: 'dark' })
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('writes the name of the brand in place of the logo', async () => {
    await mountAdmin('/home', { brand: { name: 'Acme', to: '/users' } })
    const link = find('aside .app-brand')!
    expect(link.textContent).toBe('Acme')
    expect(link.getAttribute('aria-label')).toBe('Acme, Home')
    expect(link.getAttribute('href')).toBe('/users')
  })

  it('follows the language of the labels', async () => {
    const labels = ref({ toggleSidebar: 'Barra laterale' })
    await mountAdmin('/home', { labels })
    expect(button('Barra laterale')).toBeDefined()
    expect(button('Switch to light theme')).toBeDefined()

    labels.value = { toggleSidebar: 'Seitenleiste' }
    await settle()
    expect(button('Seitenleiste')).toBeDefined()
  })
})

describe('slots', () => {
  it('fill the logo, the sidebar and the top bar', async () => {
    const slot = (name: string) => (scope?: { collapsed: boolean }) =>
      [h('i', { class: name }, String(scope?.collapsed))]
    await mountAdmin('/home', {}, {
      brand: slot('logo'),
      'sidebar-header': slot('head'),
      'sidebar-footer': slot('foot'),
      'topbar-actions': slot('actions'),
    })

    expect(texts('aside .app-brand .logo')).toEqual(['false'])
    expect(find('header .app-brand')).toBeNull()
    expect([...find('aside')!.children].map((element) => element.classList[0])).toEqual([
      'app-sidebar__brand',
      'head',
      'app-nav',
      'foot',
    ])
    expect(find('header .actions')).not.toBeNull()

    await click(button('Toggle sidebar'))
    expect(texts('aside .foot')).toEqual(['true'])
  })
})
