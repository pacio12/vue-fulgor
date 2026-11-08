import { type RouteRecordRaw } from "vue-router";
import type { Route } from "../router/types.ts";
import { type IconProps } from '@vue-fulgor/ui'

export function normalizeRoutes(routes?: RouteRecordRaw[]) : Route[] {
    if(routes) {
        const normalized = routes.map<Route|undefined>((r) => {
            if(r.component) {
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