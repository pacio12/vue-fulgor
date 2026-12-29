import { computed, watch, type App, type Plugin } from 'vue'
import {
  createRouter,
  isNavigationFailure,
  type RouteLocationNormalizedLoaded,
  type RouteRecordRaw,
  type RouterScrollBehavior,
} from 'vue-router'
import NotFoundPage from '../pages/NotFoundPage.vue'
import { normalizePath, normalizeRoutes } from '../router'
import { adminCoreKey, type AdminCoreContext } from './context'
import { defaultBrandName } from './labels'
import type { AdminCoreOptions } from './options'
import { getPageTitle } from './page'

export type AdminCoreInstance = AdminCoreContext & Plugin

const withLeadingSlash = (path: string) => (path.startsWith('/') ? path : `/${path}`)

/** Top-level router records need a leading slash; layout children do not. */
function toTopLevelRoute(route: RouteRecordRaw): RouteRecordRaw {
  const { path, alias } = route
  return {
    ...route,
    path: withLeadingSlash(path),
    ...(alias !== undefined && {
      alias: typeof alias === 'string' ? withLeadingSlash(alias) : alias.map(withLeadingSlash),
    }),
  }
}

/** Room for the top bar, set by the layout. The browser only counts it for its own scrolling. */
function getScrollPadding() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
}

/** A new page starts from its top; going back returns to where it was. */
const scrollBehavior: RouterScrollBehavior = (to, from, savedPosition) => {
  if (savedPosition) return savedPosition
  if (to.hash) return { el: to.hash, top: getScrollPadding() }
  return to.path === from.path ? false : { top: 0 }
}

function createRoutes(options: AdminCoreOptions): RouteRecordRaw[] {
  const { routes, masterLayout, homePath, includeNotFoundRoute } = options
  const isStandalone = (route: RouteRecordRaw) => !masterLayout || route.meta?.masterLayout === false
  // First, so that a standalone page at "/" wins over the redirect.
  const records = routes.filter(isStandalone).map(toTopLevelRoute)

  const home = normalizePath(homePath)
  if (masterLayout) {
    records.push({
      path: '/',
      component: masterLayout,
      children: routes.filter((route) => !isStandalone(route)),
      // Redirecting "/" to itself would never end.
      ...(home !== '/' && { redirect: home }),
    })
  } else if (home !== '/') {
    records.push({ path: '/', redirect: home })
  }

  if (includeNotFoundRoute) {
    records.push({
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundPage,
    })
  }

  return records
}

export function createAdminCore(options: AdminCoreOptions): AdminCoreInstance {
  const router = createRouter({ scrollBehavior, ...options, routes: createRoutes(options) })
  const context: AdminCoreContext = {
    router,
    routes: computed(() => normalizeRoutes(options.routes)),
    options,
  }

  function getDocumentTitle(route: RouteLocationNormalizedLoaded) {
    const title = getPageTitle(route, context)
    if (options.documentTitle) return options.documentTitle(title, route)
    const brand = options.brand?.name ?? defaultBrandName
    return title ? `${title} · ${brand}` : brand
  }

  let stopTitle: (() => void) | undefined

  if (options.documentTitle !== false) {
    router.afterEach((to, _from, failure) => {
      if (isNavigationFailure(failure) || typeof document === 'undefined') return
      stopTitle?.()
      // Until the next navigation, only a change of its texts writes it again.
      stopTitle = watch(() => getDocumentTitle(to), (title) => (document.title = title), { immediate: true })
    })
  }

  return {
    ...context,

    install(app: App) {
      app.use(router)
      app.provide(adminCoreKey, context)
      app.onUnmount(() => stopTitle?.())
    },
  }
}
