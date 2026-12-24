import { createApp } from "vue";
import App from "./App.vue";
import "@vue-fulgor/ui/style.css";
import "@vue-fulgor/admin-core/style.css";
import "./style.css";
import { createPinia } from "pinia";
import { AdminLayout, createAdminCore, NotFoundPage } from "@vue-fulgor/admin-core";
import { createWebHistory } from "vue-router";
import type { IconProps } from "@vue-fulgor/ui";

const admin = createAdminCore({
  history: createWebHistory(import.meta.env.BASE_URL),
  includeNotFoundRoute: true,
  homePath: "home",
  masterLayout: AdminLayout,
  routes: [
    {
      path: "home",
      name: "home",
      component: () => import("./pages/HomePage.vue"),
      meta: {
        icon: {
          name: 'house',
        } as IconProps,
        title: "Home",
      },
    },
    {
      path: 'demo-components',
      name: 'demo-components',
      component: () => import('./pages/ComponentsPage.vue'),
      meta: {
        icon: {
          name: "layoutTemplate"
        } as IconProps,
        title: 'Components',
      }
    },
    {
      path: 'demo-tables',
      name: 'demo-tables',
      component: () => import('./pages/DemoTablePage.vue'),
      meta: {
        icon: {
          name: "table"
        } as IconProps,
        title: 'Tables',
      }
    },
    {
      path: 'projects',
      name: 'projects',
      component: () => import('./pages/ProjectsPage.vue'),
      meta: {
        icon: {
          name: 'layers'
        } as IconProps,
        title: 'Projects',
      }
    },
    {
      path: "not-found",
      name: "Not Found",
      component: NotFoundPage,
      meta: {
        masterLayout: false,
        sidebar: false,
      }
    },
  ],
});
const app = createApp(App);
app.use(createPinia()).use(admin).mount("#app");
