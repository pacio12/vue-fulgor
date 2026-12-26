import { toValue } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import NotFoundPage from '../pages/NotFoundPage.vue'
import { getDeclaredTitle } from '../router'
import { resolveBreadcrumbs } from './breadcrumbs'
import type { AdminCoreContext } from './context'
import { defaultLabels } from './labels'

/** Names the page in the title of the document and for screen readers. */
export function getPageTitle(
  route: RouteLocationNormalizedLoaded,
  context: Pick<AdminCoreContext, 'routes' | 'options'>,
): string {
  const title = getDeclaredTitle(route)
  if (title) return title
  if (route.matched.at(-1)?.components?.default === NotFoundPage) {
    return { ...defaultLabels, ...toValue(context.options.labels) }.notFoundTitle
  }
  return resolveBreadcrumbs(route, context).at(-1)?.label ?? ''
}
