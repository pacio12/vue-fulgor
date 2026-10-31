import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";
import { createPinia } from "pinia";
import { AdminLayout, createAdminCore } from "@vue-fulgor/admin-core";
import { createWebHistory } from "vue-router";
import type { IconProps } from "@vue-fulgor/ui";

const admin = createAdminCore({
  history: createWebHistory(import.meta.env.BASE_URL),
  includeNotFoundRoute: true,
  homePath: "/home",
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
        breadcrumb: ["Home"],
        requiresAuth: true,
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
        breadcrumb: ["Demo"]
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
        breadcrumb: ["Tables"]
      }
    },
    {
      path: "/not-found",
      name: "Not Found",
      component: () => import("./pages/HomePage.vue"),
    },
  ],
});
const app = createApp(App);
app.use(createPinia()).use(admin).mount("#app");
