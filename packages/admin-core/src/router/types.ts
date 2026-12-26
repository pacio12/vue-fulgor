import type { Component, MaybeRefOrGetter } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import type { IconName, IconProps } from '@vue-fulgor/ui'

/** A name of the ui package's list, its props, or any component that draws an icon. */
export type AdminIcon = IconName | IconProps | Component

/** An entry of the navigation tree, built from a route. */
export interface AdminRoute {
  /** Stays the same when other entries are hidden or the language changes. */
  id: string
  label: string
  /** Full path, with the leading slash. */
  fullPath: string
  /** The same path, or undefined for a group that has no page of its own to open. */
  path?: string
  icon?: AdminIcon
  /** Heading the entry is listed under. Only read on the first level. */
  section?: string
  /** If present, the entry is a group that opens to show these. */
  children?: AdminRoute[]
}

/**
 * A breadcrumb segment declared with `meta.breadcrumb`, for the pages that are not in
 * the navigation tree, such as detail and edit pages.
 */
export interface ExtraBreadcrumb {
  label: string | ((route: RouteLocationNormalizedLoaded) => string)
  /** Leave it out for the current page. */
  path?: string | ((route: RouteLocationNormalizedLoaded) => string)
  icon?: AdminIcon
}

/** A string is a segment with only a label. */
export type BreadcrumbMeta = Array<string | ExtraBreadcrumb>

declare module 'vue-router' {
  interface RouteMeta {
    /**
     * Label in the sidebar and the breadcrumbs, and title of the document.
     * A ref or a getter follows a change of language.
     */
    title?: MaybeRefOrGetter<string>
    icon?: AdminIcon
    /** Heading of the sidebar under which a first-level route is listed. Accepts the same as `title`. */
    section?: MaybeRefOrGetter<string>
    /**
     * `false` leaves the route, and its children, out of the navigation. A ref or a getter
     * can change it later, for example with the role of the user. The page stays reachable.
     */
    sidebar?: MaybeRefOrGetter<boolean>
    /** `false` renders a top-level route outside the master layout. */
    masterLayout?: boolean
    breadcrumb?: BreadcrumbMeta
  }
}
