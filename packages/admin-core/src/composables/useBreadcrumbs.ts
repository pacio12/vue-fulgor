import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { resolveBreadcrumbs } from '../core/breadcrumbs'
import type { ExtraBreadcrumb } from '../router/types'
import { useAdminCore } from './useAdminCore'

/**
 * Breadcrumb for a route used both to create and to edit, told apart by a parameter:
 * `crudLabel('id', { entity: 'product' })` gives "Create product" without `:id` and
 * "Edit product" with it.
 */
export function crudLabel(
  paramName: string,
  options: { entity: string; createVerb?: string; editVerb?: string },
): ExtraBreadcrumb {
  const { entity, createVerb = 'Create', editVerb = 'Edit' } = options
  return {
    label: (route) => `${route.params[paramName] ? editVerb : createVerb} ${entity}`,
  }
}

/**
 * The breadcrumbs of the current route: the home page, the entries of the navigation tree
 * that lead to it (for `/users/42/edit`, those of `/users`), then `meta.breadcrumb`.
 */
export function useBreadcrumbs() {
  const route = useRoute()
  const context = useAdminCore()

  return { items: computed(() => resolveBreadcrumbs(route, context)) }
}
