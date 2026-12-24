import type { App, Component, Plugin } from "vue";
import { createRouter, type RouteRecordRaw, type RouterOptions } from "vue-router";

import { adminCoreKey, type AdminCoreContext } from "./context";
import { normalizeRoutes } from "../router";
import NotFoundPage from "../pages/NotFoundPage.vue";

export type AdminCoreRouterOptions = {
  includeNotFoundRoute?: boolean;
  routes: readonly RouteRecordRaw[];
};

export type AdminCoreBreadcrumbsOptions = {
  homePath?: string;
  showBreadcrumbs?: boolean;
};

export type AdminCoreUIOptions = {
  masterLayout?: Component;
};

export type AdminCoreOptions = Omit<RouterOptions, "routes"> &
  AdminCoreRouterOptions &
  AdminCoreBreadcrumbsOptions &
  AdminCoreUIOptions;

export type AdminCoreInstance = AdminCoreContext & Plugin;

const withLeadingSlash = (path: string) => path.startsWith("/") ? path : `/${path}`;

/** Top-level router records need a leading slash; layout children do not. */
function toTopLevelRoute(route: RouteRecordRaw): RouteRecordRaw {
  const { path, alias } = route;
  return {
    ...route,
    path: withLeadingSlash(path),
    ...(alias !== undefined && {
      alias: typeof alias === "string" ? withLeadingSlash(alias) : alias.map(withLeadingSlash),
    }),
  };
}

export function createAdminCore(options: AdminCoreOptions): AdminCoreInstance {
  const {
    routes: inputRoutes,
    ...routerOptions
  } = options;

  const normalized = normalizeRoutes([...inputRoutes]);
  let routes: RouteRecordRaw[];

  if (options.masterLayout) {
    // Routes render inside the master layout unless they opt out explicitly.
    const isStandalone = (r: RouteRecordRaw) => r.meta?.masterLayout === false;
    routes = [
      // First, so that a standalone page at "/" wins over the layout redirect.
      ...inputRoutes.filter(isStandalone).map(toTopLevelRoute),
      {
        path: "/",
        redirect: options.homePath,
        component: options.masterLayout,
        children: inputRoutes.filter((r) => !isStandalone(r)),
      },
    ];
  } else {
    routes = inputRoutes.map(toTopLevelRoute);
  }
  if (options.includeNotFoundRoute) {
    routes.push({
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: NotFoundPage,
      meta: { title: "404" },
    });
  }

  const router = createRouter({
    ...routerOptions,
    routes
  });

  const context: AdminCoreContext = {
    router,
    routes: normalized,
    options,
  };

  return {
    ...context,

    install(app: App) {
      app.use(router);
      app.provide(adminCoreKey, context);
    },
  };
}
