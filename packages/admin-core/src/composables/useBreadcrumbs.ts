import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { IconProps } from '@vue-fulgor/ui'
import { useAdminCore } from './useAdminCore'


// export interface Breadcrumb
export interface BreadcrumbItem {
  label?: string
  /** Full path (with leading slash), undefined = not navigable (group / current page) */
  path?: string
  icon?: IconProps
  /** Child routes — if present, the item gets a dropdown to jump to a sibling/child page */
  children?: BreadcrumbItem[]
}

export type BreadcrumbTrail = BreadcrumbItem[];

/**
 * A single extra breadcrumb segment, declared via `route.meta.breadcrumb`
 * for pages that are NOT part of the sidebar tree (e.g. CRUD detail/edit pages).
 *
 * - `label` can be a static string or a function reading from the route
 *   (e.g. to show the entity name: `(route) => \`Edit \${route.params.id}\``)
 * - `path` is optional — omit it for the current page (last segment)
 */
export interface ExtraBreadcrumb {
  label: string | ((route: ReturnType<typeof useRoute>) => string)
  path?: string | ((route: ReturnType<typeof useRoute>) => string)
  icon?: IconProps
}

/** String entries are shorthand for breadcrumb segments with only a label. */
export type BreadcrumbMeta = Array<string | ExtraBreadcrumb>

/**
 * Helper for the common CRUD pattern: a single route used for both
 * "create" and "edit", distinguished by the presence of a route param.
 *
 *   breadcrumb: [
 *     crudLabel('id', { entity: 'product' }),
 *   ]
 *
 * → no `:id` param  → "Create product"
 * → `:id` present   → "Edit product"
 *
 * Customize verbs/casing via options if needed.
 */
export function crudLabel(
  paramName: string,
  options: { entity: string; createVerb?: string; editVerb?: string },
  
): ExtraBreadcrumb {
  const { entity, createVerb = 'Create', editVerb = 'Edit' } = options
  return {
    label: (route) => {
      const id = route.params[paramName]
      return id ? `${editVerb} ${entity}` : `${createVerb} ${entity}`
    },
  }
}

/**
 * Recursively walks `routes` to find the trail of items leading to `targetPath`.
 * Returns the full ancestor chain including the matched leaf, or null if not found.
 */
function findTrail(items: BreadcrumbTrail, targetPath: string, trail: BreadcrumbTrail = []): BreadcrumbTrail | null {
  for (const item of items) {
    const nextTrail = [...trail, item]
    if (item.path !== undefined && normalizePath(item.path) === targetPath) return nextTrail
    if (item.children) {
      const found = findTrail(item.children, targetPath, nextTrail)
      if (found) return found
    }
  }
  return null
}

function normalizePath(path?: string): string {
  return (path ?? '').replace(/^\/+|\/+$/g, '')
}

function toRoutePath(path?: string): string {
  const normalized = normalizePath(path)
  return normalized ? `/${normalized}` : '/'
}

/**
 * Builds the breadcrumb trail for the current route.
 *
 * Two sources are combined:
 *
 * 1. **Sidebar tree** (`admin_routes`) — matched by the closest ancestor path.
 *    For CRUD pages this resolves to the "list" page (e.g. `/users`).
 *
 * 2. **Extra segments** (`route.meta.breadcrumb: ExtraBreadcrumb[]`) — appended
 *    after the sidebar trail. Used for pages not present in the sidebar, such
 *    as `/users/:id/edit`. Labels/paths can be dynamic functions of the route.
 *
 * Example for `/users/42/edit` with:
 *   meta: {
 *     breadcrumb: [
 *       { label: 'Users', path: '/users' },                                    // optional override
 *       { label: (route) => `Edit user #${route.params.id}` },                 // current page
 *     ]
 *   }
 *
 * → Home / Users / Edit user #42
 */
export function useBreadcrumbs() {
  const route = useRoute()
  const adminCoreContext = useAdminCore();
  const routes = adminCoreContext.routes;
  const adminCoreOptions = adminCoreContext.options
  const homePath = normalizePath(adminCoreOptions.homePath)



  const items = computed<BreadcrumbItem[]>(() => {
    const currentPath = normalizePath(route.path)

    // Extra segments declared on the route, if any
    const breadcrumbMeta = route.meta.breadcrumb as BreadcrumbMeta | undefined
    const extra = (breadcrumbMeta ?? []).map((segment) =>
      typeof segment === 'string' ? { label: segment } : segment,
    )

    // Find the closest ancestor in the sidebar tree.
    // For a CRUD page like 'users/42/edit', walk up the path segments
    // until we find a match (e.g. 'users').
    let trail: BreadcrumbItem[] | null = null
    const segments = currentPath ? currentPath.split('/') : []
    for (let i = segments.length; i > 0; i--) {
      trail = findTrail(routes, segments.slice(0, i).join('/'))
      if (trail) break
    }
    trail ??= []

    const result: BreadcrumbItem[] = [
      { label: 'Home', path: toRoutePath(homePath), icon: { name: 'house' }, children: routes },
    ]

    trail.forEach((item) => {
      if (item.path !== undefined && normalizePath(item.path) === homePath) return
      result.push({
        label: item.label,
        path: item.path ? toRoutePath(item.path) : undefined,
        icon: item.icon,
        children: item.children,
      })
    })

    // Append extra (non-sidebar) segments — e.g. CRUD edit pages
    extra.forEach((seg) => {
      const path = typeof seg.path === 'function' ? seg.path(route) : seg.path
      result.push({
        label: typeof seg.label === 'function' ? seg.label(route) : seg.label,
        path: path !== undefined ? toRoutePath(path) : undefined,
        icon: seg.icon,
      })
    })

    // Fallback: route not in sidebar and no extra breadcrumb declared
    if (trail.length === 0 && extra.length === 0 && currentPath && currentPath !== homePath) {
      const title = typeof route.meta.title === 'string' ? route.meta.title : currentPath
      result.push({ label: title })
    }

    return result
  })

  return { items }
}