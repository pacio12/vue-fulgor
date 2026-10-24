import type {IconProps} from "@vue-fulgor/ui";

interface Route {
    label: string,
    path?: string,
    icon?: IconProps,
    meta?: object,
    /** If present, this item becomes a collapsible group containing these routes */
    children?: Route[],
}

// type Route = RouteRecordRaw

export type {
    Route
}