import { toValue } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { findTrail, getDeclaredPath, getDeclaredTitle, normalizePath } from '../router'
import type { AdminIcon, AdminRoute } from '../router/types'
import type { AdminCoreContext } from './context'
import { defaultLabels } from './labels'

export interface BreadcrumbItem {
  label: string
  /** Full path, with the leading slash. Undefined when there is nothing to open. */
  path?: string
  icon?: AdminIcon
  /** Pages of a group: the segment opens a menu with them. */
  children?: AdminRoute[]
}

/** The breadcrumbs of `route`: home, the entries of the navigation tree, `meta.breadcrumb`. */
export function resolveBreadcrumbs(
  route: RouteLocationNormalizedLoaded,
  { routes, options }: Pick<AdminCoreContext, 'routes' | 'options'>,
): BreadcrumbItem[] {
  const homePath = normalizePath(options.homePath)
  const currentPath = getDeclaredPath(route)
  const trail = findTrail(routes.value, currentPath)
  const isHome = trail.at(-1)?.path === homePath || currentPath === homePath
  const home = findTrail(routes.value, homePath).at(-1)

  const extra = (route.matched.at(-1)?.meta.breadcrumb ?? []).map((segment) => {
    if (typeof segment === 'string') return { label: segment }
    const { label, path, icon } = segment
    const target = typeof path === 'function' ? path(route) : path
    return {
      label: typeof label === 'function' ? label(route) : label,
      path: target === undefined ? undefined : normalizePath(target),
      icon,
    }
  })

  const items: BreadcrumbItem[] = [
    {
      label: home?.label || (toValue(options.labels)?.home ?? defaultLabels.home),
      path: homePath,
      icon: home?.icon ?? 'house',
    },
    ...(isHome ? [] : trail)
      .filter((item) => item.path !== homePath)
      .map(({ label, path, icon, children }) => ({ label, path, icon, children })),
    ...extra,
  ]

  // A page out of the tree that declares nothing still has its title.
  const isListed = currentPath === homePath || trail.at(-1)?.path === currentPath
  const title = getDeclaredTitle(route)
  if (!isListed && !extra.length && title) items.push({ label: title })

  return items
}
