import { describe, expect, it } from 'vitest'
import { computed, ref } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { findTrail, normalizeRoutes } from './index'

const component = { template: '<div />' }
const labels = (routes: { label: string }[]) => routes.map(({ label }) => label)

const nested: RouteRecordRaw[] = [
  { path: 'home', component, meta: { title: 'Home' } },
  { path: 'users', component, meta: { title: 'Users' } },
  {
    path: 'settings',
    meta: { title: 'Settings', section: 'Account' },
    children: [
      { path: '', component, meta: { title: 'General' } },
      {
        path: 'team',
        meta: { title: 'Team' },
        children: [
          { path: 'members', component, meta: { title: 'Members' } },
          { path: '/roles', component, meta: { title: 'Roles' } },
        ],
      },
    ],
  },
]

describe('normalizeRoutes', () => {
  it('uses the title as label and falls back to the route name', () => {
    const routes = normalizeRoutes([
      { path: 'home', component, meta: { title: 'Home' } },
      { path: '/users/', name: 'users', component },
    ])

    expect(routes.map(({ label, path }) => ({ label, path }))).toEqual([
      { label: 'Home', path: '/home' },
      { label: 'users', path: '/users' },
    ])
  })

  it('leaves out hidden routes, routes with parameters and empty groups', () => {
    const routes = normalizeRoutes([
      { path: 'login', component, meta: { sidebar: false } },
      { path: 'users/:id', component },
      { path: 'old', redirect: '/new' },
      { path: 'hidden', meta: { sidebar: false }, children: [{ path: 'page', component }] },
      { path: 'group', children: [{ path: ':id', component }] },
    ])

    expect(routes).toEqual([])
  })

  it('gives nested routes their full path, at every level', () => {
    const settings = normalizeRoutes(nested)[2]!
    const team = settings.children![1]!

    expect(settings).toMatchObject({ path: '/settings', section: 'Account' })
    expect(settings.children![0]!.path).toBe('/settings')
    // Nothing answers at /settings/team.
    expect(team.path).toBeUndefined()
    expect(team.children!.map(({ path }) => path)).toEqual(['/settings/team/members', '/roles'])
  })

  it('lists a page whose children are all hidden as a page, not as a group', () => {
    const [users] = normalizeRoutes([
      { path: 'users', component, children: [{ path: ':id', component }] },
    ])

    expect(users).toMatchObject({ path: '/users', children: undefined })
  })

  it('follows the refs and getters of the routes, and keeps the ids', () => {
    const isAdmin = ref(false)
    const title = ref('Users')
    const tree = computed(() =>
      normalizeRoutes([
        { path: 'audit', component, meta: { title: 'Audit', sidebar: () => isAdmin.value } },
        { path: 'users', component, meta: { title, section: () => `${title.value}!` } },
        { path: 'admin', children: [{ path: 'logs', component, meta: { title: 'Logs', sidebar: isAdmin } }] },
      ]),
    )
    expect(tree.value).toMatchObject([{ label: 'Users', section: 'Users!' }])
    const { id } = tree.value[0]!

    isAdmin.value = true
    title.value = 'Utenti'
    expect(labels(tree.value)).toEqual(['Audit', 'Utenti', ''])
    expect(tree.value[1]).toMatchObject({ id, section: 'Utenti!' })
  })

  it('hides an entry whose condition has no answer yet', () => {
    const user: { isAdmin?: boolean } = {}
    const sidebar = () => user.isAdmin as boolean
    expect(normalizeRoutes([{ path: 'audit', component, meta: { sidebar } }])).toEqual([])
  })
})

describe('findTrail', () => {
  const routes = normalizeRoutes(nested)

  it('goes from the group to the page', () => {
    expect(labels(findTrail(routes, '/settings/team/members'))).toEqual(['Settings', 'Team', 'Members'])
    expect(labels(findTrail(routes, '/settings/'))).toEqual(['Settings', 'General'])
  })

  it('uses the closest ancestor of a page that is not listed', () => {
    expect(labels(findTrail(routes, '/users/42/edit'))).toEqual(['Users'])
    expect(findTrail(routes, '/users-archive')).toEqual([])
  })

  it('finds a group that has no page of its own', () => {
    expect(labels(findTrail(routes, '/settings/team/:id'))).toEqual(['Settings', 'Team'])
  })

  it('does not take the page at the path of a group as ancestor of the others', () => {
    expect(labels(findTrail(routes, '/settings/:id'))).toEqual(['Settings'])
  })

  it('does not take the page at the root as ancestor of the others', () => {
    const atRoot = normalizeRoutes([{ path: '', component, meta: { title: 'Home' } }])

    expect(labels(findTrail(atRoot, '/'))).toEqual(['Home'])
    expect(findTrail(atRoot, '/other')).toEqual([])
  })
})
