import { type RouteRecordRaw } from "vue-router";
import type { Route } from "../router/types.ts";
import { type IconProps } from '@vue-fulgor/ui'

/**
 * Routes with `meta.sidebar: false` are hidden explicitly. Paths with params
 * (e.g. `users/:id/edit`) are never listed: they have no concrete URL to link to.
 */
function isNavigable(route: RouteRecordRaw): boolean {
    return route.meta?.sidebar !== false && !route.path.includes(':')
}

/** Builds the navigation tree shared by the sidebar and the breadcrumbs. */
export function normalizeRoutes(routes?: RouteRecordRaw[]) : Route[] {
    if(routes) {
        const normalized = routes.map<Route|undefined>((r) => {
            if(r.component && isNavigable(r)) {
                const icon: IconProps | undefined = r.meta?.icon as IconProps | undefined;
                return {
                    label:      r.meta?.title ?? r.name ?? '',
                    path:       r.path,
                    icon,       
                    meta:       r.meta,
                    children:   normalizeRoutes(r.children)
                } as Route
            }
            return undefined;
        });
        return normalized.filter((r) => r != undefined);
    }
    else return [];
}