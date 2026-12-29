import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { crudLabel } from '../composables/useBreadcrumbs'
import { routes } from '../test-utils'
import { resolveBreadcrumbs } from './breadcrumbs'
import { createAdminCore } from './createAdminCore'
import type { AdminCoreOptions } from './options'

const component = { template: '<div />' }
const masterLayout = { template: '<router-view />' }

function create(options: Partial<AdminCoreOptions> = {}) {
  return createAdminCore({ history: createMemoryHistory(), homePath: 'home', masterLayout, routes, ...options })
}

async function breadcrumbs(path: string, options?: Partial<AdminCoreOptions>) {
  const admin = create(options)
  await admin.router.push(path)
  return resolveBreadcrumbs(admin.router.currentRoute.value, admin).map(({ label, path }) => [label, path])
}

describe('document title', () => {
  beforeEach(() => (document.title = 'Initial'))

  it('holds the page and the brand', async () => {
    const { router } = create({ brand: { name: 'Acme' } })
    await router.push('/users')
    expect(document.title).toBe('Users · Acme')

    await router.push('/settings/team/roles')
    expect(document.title).toBe('Roles · Acme')
  })

  it('uses the last breadcrumb for a page without title', async () => {
    const { router } = create({
      routes: [
        ...routes,
        { path: 'users/new', component, meta: { sidebar: false, breadcrumb: [crudLabel('id', { entity: 'user' })] } },
      ],
    })
    await router.push('/users/new')
    expect(document.title).toBe('Create user · VueFulgor')
  })

  it('does not take the title of the group a page is in', async () => {
    const shop = {
      path: 'shop',
      component,
      meta: { title: 'Shop', breadcrumb: ['Leaked'] },
      children: [
        { path: '', component },
        { path: 'named', name: 'Named', component },
        { path: 'products/:id/edit', component, meta: { breadcrumb: [crudLabel('id', { entity: 'product' })] } },
      ],
    }
    const { router } = create({ routes: [...routes, shop] })
    const titles: string[] = []
    for (const path of ['/shop', '/shop/named', '/shop/products/1/edit']) {
      await router.push(path)
      titles.push(document.title.split(' · ')[0]!)
    }
    expect(titles).toEqual(['Shop', 'Named', 'Edit product'])
    expect(await breadcrumbs('/shop/products/1/edit', { routes: [...routes, shop] })).toEqual([
      ['Home', '/home'],
      ['Shop', '/shop'],
      ['Edit product', undefined],
    ])
  })

  it('follows the language of the current page only', async () => {
    const users = ref('Users')
    const teams = ref('Teams')
    const { router } = create({
      routes: [
        { path: 'users', component, meta: { title: users } },
        { path: 'teams', component, meta: { title: () => teams.value } },
      ],
    })
    await router.push('/users')
    users.value = 'Utenti'
    await nextTick()
    expect(document.title).toBe('Utenti · VueFulgor')

    await router.push('/teams')
    document.title = 'Set by the page'
    users.value = 'Benutzer'
    await nextTick()
    expect(document.title).toBe('Set by the page')
    teams.value = 'Squadre'
    await nextTick()
    expect(document.title).toBe('Squadre · VueFulgor')
  })

  it('can be changed or left alone', async () => {
    await create({ documentTitle: (title) => `${title}!` }).router.push('/users')
    expect(document.title).toBe('Users!')

    await create({ documentTitle: false }).router.push('/teams')
    expect(document.title).toBe('Users!')
  })
})

describe('routes', () => {
  it('redirects the root to the home page, with or without slash', async () => {
    for (const homePath of ['home', '/home']) {
      const { router } = create({ homePath })
      await router.push('/')
      expect(router.currentRoute.value.path).toBe('/home')
    }
  })

  it('does not redirect a home page at the root to itself', async () => {
    const { router } = create({ homePath: '/', routes: [{ path: '', name: 'start', component }] })
    await router.push('/')
    expect(router.currentRoute.value.name).toBe('start')
  })

  it('redirects to the home page without a layout too', async () => {
    const { router } = create({ masterLayout: undefined, includeNotFoundRoute: true })
    await router.push('/')
    expect(router.currentRoute.value.path).toBe('/home')
  })

  it('names the page of unknown addresses with the labels of that moment', async () => {
    let notFoundTitle = ''
    const labels = () => {
      if (!notFoundTitle) throw new Error('Read before the application is ready')
      return { notFoundTitle }
    }
    const { router } = create({ includeNotFoundRoute: true, labels })
    notFoundTitle = 'Pagina non trovata'
    await router.push('/missing')
    expect(document.title).toBe('Pagina non trovata · VueFulgor')
  })
})

describe('breadcrumbs', () => {
  it('go from the home page to the current one', async () => {
    expect(await breadcrumbs('/home')).toEqual([['Home', '/home']])
    expect(await breadcrumbs('/settings/team/roles')).toEqual([
      ['Home', '/home'],
      ['Settings', undefined],
      ['Team', undefined],
      ['Roles', '/settings/team/roles'],
    ])
  })

  it('end with the title of a page that is not listed', async () => {
    expect(await breadcrumbs('/users/42')).toEqual([
      ['Home', '/home'],
      ['Users', '/users'],
      ['User', undefined],
    ])
  })

  it('recognise a page opened through an alias or in another letter case', async () => {
    const group = {
      path: 'people',
      meta: { title: 'People' },
      children: [{ path: 'staff', alias: '/crew', component, meta: { title: 'Staff' } }],
    }
    for (const path of ['/crew', '/People/STAFF']) {
      expect(await breadcrumbs(path, { routes: [group] })).toEqual([
        ['Home', '/home'],
        ['People', undefined],
        ['Staff', '/people/staff'],
      ])
    }
  })

  it('name the home page with the labels when its route has no title', async () => {
    const options = { routes: [{ path: 'home', component }], labels: { home: 'Inizio' } }
    expect(await breadcrumbs('/home', options)).toEqual([['Inizio', '/home']])
  })
})
