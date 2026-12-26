import type { Component, MaybeRefOrGetter } from 'vue'
import type { RouteLocationNormalizedLoaded, RouteLocationRaw, RouteRecordRaw, RouterOptions } from 'vue-router'
import type { AdminLabels } from './labels'

export type AdminTheme = 'light' | 'dark' | 'system'

export interface AdminBrandOptions {
  /** Name of the application, also used in the title of the document. `VueFulgor` by default. */
  name?: string
  /** Where the logo leads. The home page by default. */
  to?: RouteLocationRaw
}

export interface AdminSidebarOptions {
  /** Whether it starts collapsed on wide screens. On narrower ones it always does. */
  collapsed?: boolean
}

export interface AdminSearchOptions {
  /** Called by the button and by the shortcut. */
  onOpen: () => void
  /** Whether Ctrl+K, or ⌘K, opens it too. On by default. */
  shortcut?: boolean
}

export interface AdminNotificationsOptions {
  onOpen: () => void
  /** Unread ones: above 0, the button shows a dot. */
  count?: MaybeRefOrGetter<number>
}

export interface AdminCoreOptions extends Omit<RouterOptions, 'routes'> {
  routes: readonly RouteRecordRaw[]
  /** Adds a page for the addresses that match no route. */
  includeNotFoundRoute?: boolean
  /** Path that `/` redirects to, and first breadcrumb. */
  homePath?: string
  /** Component that holds the pages: `AdminLayout`, or one that wraps it to fill its slots. */
  masterLayout?: Component
  brand?: AdminBrandOptions
  sidebar?: AdminSidebarOptions
  /** Used until the user chooses a theme. `system` by default. */
  defaultTheme?: AdminTheme
  showBreadcrumbs?: boolean
  /** Without it the search button is not shown. */
  search?: AdminSearchOptions
  /** Without it the notifications button is not shown. */
  notifications?: AdminNotificationsOptions
  /**
   * Title of the document after each navigation, `Page · Brand` by default.
   * `false` leaves the title alone.
   */
  documentTitle?: false | ((title: string, route: RouteLocationNormalizedLoaded) => string)
  /** Texts to replace. A ref or a getter follows a change of language. */
  labels?: MaybeRefOrGetter<Partial<AdminLabels>>
}
