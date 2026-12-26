import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createWebHistory } from 'vue-router'
import { createAdminCore, NotFoundPage } from '@vue-fulgor/admin-core'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@vue-fulgor/ui/style.css'
import '@vue-fulgor/admin-core/style.css'
import './style.css'
import App from './App.vue'
import DemoLayout from './layouts/DemoLayout.vue'
import { installDemoTheme } from './themes'

const admin = createAdminCore({
  history: createWebHistory(import.meta.env.BASE_URL),
  includeNotFoundRoute: true,
  homePath: 'home',
  masterLayout: DemoLayout,
  routes: [
    {
      path: 'home',
      name: 'home',
      component: () => import('./pages/HomePage.vue'),
      meta: { title: 'Home', icon: 'house' },
    },
    {
      path: 'projects',
      name: 'projects',
      component: () => import('./pages/ProjectsPage.vue'),
      meta: { title: 'Projects', icon: 'layers' },
    },
    {
      path: 'demo-components',
      name: 'demo-components',
      component: () => import('./pages/ComponentsPage.vue'),
      meta: { title: 'Components', icon: 'layoutTemplate', section: 'Library' },
    },
    {
      path: 'demo-tables',
      name: 'demo-tables',
      component: () => import('./pages/DemoTablePage.vue'),
      meta: { title: 'Tables', icon: 'table', section: 'Library' },
    },
    {
      // Without a component: it only groups its children, at /settings/...
      path: 'settings',
      redirect: '/settings/profile',
      meta: { title: 'Settings', icon: 'settings', section: 'Account' },
      children: [
        {
          path: 'profile',
          name: 'settings-profile',
          component: () => import('./pages/SettingsProfilePage.vue'),
          meta: { title: 'Profile' },
        },
        {
          path: 'notifications',
          name: 'settings-notifications',
          component: () => import('./pages/SettingsNotificationsPage.vue'),
          meta: { title: 'Notifications' },
        },
        {
          path: 'appearance',
          name: 'settings-appearance',
          component: () => import('./pages/SettingsAppearancePage.vue'),
          meta: { title: 'Appearance' },
        },
      ],
    },
    {
      path: 'not-found',
      name: 'Not Found',
      component: NotFoundPage,
      meta: { title: 'Page not found', masterLayout: false, sidebar: false },
    },
  ],
})

installDemoTheme()
createApp(App).use(createPinia()).use(admin).mount('#app')
