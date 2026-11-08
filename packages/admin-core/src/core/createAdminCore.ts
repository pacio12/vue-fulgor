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

export function createAdminCore(options: AdminCoreOptions): AdminCoreInstance {
  const {
    routes: inputRoutes,
    ...routerOptions
  } = options;

  let tempRoutes = [...inputRoutes];
  tempRoutes = tempRoutes.filter(r => !r.meta?.masterLayout);
  const normalized = normalizeRoutes(tempRoutes);
  const layoutChildren: RouteRecordRaw[] = tempRoutes;
  let routes = layoutChildren;

  if (options.masterLayout) {
    const routerRoutes: RouteRecordRaw[] = [
      {
        path: "/",
        redirect: options.homePath,
        component: options.masterLayout,
        children: layoutChildren,
      },
    ];
    routes = routerRoutes;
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
