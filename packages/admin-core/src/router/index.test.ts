import { describe, expect, it } from 'vitest'
import { normalizeRoutes } from './index'

const component = { template: '<div />' }

describe('normalizeRoutes', () => {
  it('uses the title as label and falls back to the route name', () => {
    const routes = normalizeRoutes([
      { path: 'home', component, meta: { title: 'Home' } },
      { path: 'users', name: 'users', component },
    ])

    expect(routes.map(({ label, path }) => ({ label, path }))).toEqual([
      { label: 'Home', path: 'home' },
      { label: 'users', path: 'users' },
    ])
  })

  it('leaves out hidden routes and routes with parameters', () => {
    const routes = normalizeRoutes([
      { path: 'login', component, meta: { sidebar: false } },
      { path: 'users/:id', component },
    ])

    expect(routes).toEqual([])
  })
})
