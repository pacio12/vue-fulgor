import { toValue } from 'vue'
import type { RouteLocationNormalizedLoaded, RouteRecordRaw } from 'vue-router'
import type { AdminRoute } from './types'

/** One leading slash, none at the end. */
export function normalizePath(path = ''): string {
  return `/${path.replace(/^\/+|\/+$/g, '')}`
}

/** Like the router does: a child path that starts with a slash ignores its parent's. */
function joinPath(parent: string, path: string) {
  return normalizePath(path.startsWith('/') ? path : `${parent}/${path}`)
}

/** Paths with parameters, such as `users/:id/edit`, have no single address to link to. */
function isNavigable(route: RouteRecordRaw) {
  const sidebar = route.meta?.sidebar
  // A condition with no answer yet, such as the role of a user still loading, hides the entry.
  return (sidebar === undefined || Boolean(toValue(sidebar))) && !route.path.includes(':')
}

/**
 * Builds the navigation tree shared by the sidebar and the breadcrumbs. Reads the refs and
 * getters in `meta`: call it in a `computed` to follow them.
 */
export function normalizeRoutes(
  routes: readonly RouteRecordRaw[] = [],
  parentPath = '',
  parentLabel = '',
  parentId = '',
): AdminRoute[] {
  return routes.flatMap((route, index) => {
    if (!isNavigable(route)) return []

    // The position among all the routes, hidden ones included. Paths can repeat: groups may have none.
    const id = `${parentId}/${index}`
    const path = joinPath(parentPath, route.path)
    // The page at the path of its group can go without a title of its own.
    const inherited = path === parentPath ? parentLabel : ''
    const label = toValue(route.meta?.title) ?? (typeof route.name === 'string' ? route.name : inherited)
    const children = normalizeRoutes(route.children, path, label, id)
    const hasComponent = Boolean(route.component ?? route.components)
    if (!hasComponent && !children.length) return []

    // A group without a component only opens if a redirect or a child answers at its path.
    const hasPage =
      hasComponent || Boolean(route.redirect) || children.some((child) => child.path === path)

    return {
      id,
      label,
      fullPath: path,
      path: hasPage ? path : undefined,
      icon: route.meta?.icon,
      section: toValue(route.meta?.section),
      children: children.length ? children : undefined,
    }
  })
}

/** The entries from the root to the one at `path`: the deepest, when a group and a child share it. */
function findExactTrail(routes: AdminRoute[], path: string): AdminRoute[] | undefined {
  for (const route of routes) {
    const below = route.children && findExactTrail(route.children, path)
    if (below) return [route, ...below]
    if (route.fullPath === path) return [route]
  }
}

/**
 * The entries that lead to the page declared at `path`. A page out of the tree, such as
 * `/users/:id/edit`, belongs to its closest ancestor in it.
 */
export function findTrail(routes: AdminRoute[], declaredPath: string): AdminRoute[] {
  let path = normalizePath(declaredPath)
  let isExact = true
  for (;;) {
    const trail = findExactTrail(routes, path)
    if (trail && isExact) return trail
    // The page at the path of a group is not an ancestor of the others in it.
    if (trail) return trail.filter((item, index) => item.fullPath !== trail[index - 1]?.fullPath)

    // Neither is the home page.
    isExact = false
    path = path.slice(0, path.lastIndexOf('/'))
    if (!path) return []
  }
}

/**
 * The path the page was declared with, such as `/users/:id`. Unlike the address, it does not
 * change with an alias, the letter case or the encoding.
 */
export function getDeclaredPath(route: RouteLocationNormalizedLoaded): string {
  const record = route.matched.at(-1)
  return normalizePath((record?.aliasOf ?? record)?.path ?? route.path)
}

/**
 * The title declared by the page itself: `route.meta` also holds what its parents declare.
 * Only a page at the same path as its parent takes the parent's.
 */
export function getDeclaredTitle(route: RouteLocationNormalizedLoaded): string | undefined {
  const page = route.matched.at(-1)
  return route.matched
    .filter((record) => page && normalizePath(record.path) === normalizePath(page.path))
    .map((record) => toValue(record.meta.title))
    .filter(Boolean)
    .at(-1)
}
