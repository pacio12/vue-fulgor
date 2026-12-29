# @vue-fulgor/admin-core

Admin layout, routing helpers, navigation, and theme support for VueFulgor.

## Install

```sh
npm install @vue-fulgor/admin-core @vue-fulgor/ui vue vue-router pinia
```

It works with Vue Router 5, or 4 from 4.6.4, and with Pinia 4 or 3.

Configure Tailwind CSS 4 with the Vite plugin:

```sh
npm install -D tailwindcss @tailwindcss/vite
```

Add the plugin to `vite.config.ts`, or the utility classes are not generated:

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
})
```

Import the Tailwind entry point in the main stylesheet. It includes the one of
`@vue-fulgor/ui`:

```css
@import "tailwindcss";
@import "@vue-fulgor/admin-core/tailwind.css";
```

Import the compiled styles once, before the main stylesheet, then install Pinia and
the plugin returned by `createAdminCore()`:

```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createWebHistory } from 'vue-router'
import { AdminLayout, createAdminCore } from '@vue-fulgor/admin-core'
import '@vue-fulgor/ui/style.css'
import '@vue-fulgor/admin-core/style.css'
import './style.css'
import App from './App.vue'

const admin = createAdminCore({
  history: createWebHistory(),
  masterLayout: AdminLayout,
  homePath: 'home',
  brand: { name: 'Acme' },
  routes: [
    {
      path: 'home',
      component: () => import('./pages/HomePage.vue'),
      meta: { title: 'Home', icon: 'house' },
    },
  ],
})

createApp(App).use(createPinia()).use(admin).mount('#app')
```

`App.vue` only needs a `<RouterView />`. For the content of the pages use the components of
`@vue-fulgor/ui`, listed in its
[reference](https://github.com/pacio12/vue-fulgor/blob/main/AGENTS.md).

## Options

Besides those of Vue Router's `createRouter`:

| Option | Default | Description |
| --- | --- | --- |
| `routes` | required | Pages and navigation, see [Routes](#routes). |
| `masterLayout` | — | Component that holds the pages: `AdminLayout`, or one that wraps it. |
| `homePath` | `/` | Path that `/` redirects to, and first breadcrumb. |
| `includeNotFoundRoute` | `false` | Adds a page for the addresses that match no route. |
| `brand` | — | `name` replaces the VueFulgor logo and is used in the title of the document; `to` is where the logo leads, the home page by default. For a drawn logo use the `brand` slot. |
| `sidebar` | — | `collapsed`: whether it starts collapsed on wide screens. |
| `defaultTheme` | `'system'` | `light`, `dark` or `system`, until the user chooses. |
| `showBreadcrumbs` | `true` | |
| `search` | — | `{ onOpen, shortcut? }` shows a search button and listens to Ctrl+K, or ⌘K, unless `shortcut` is `false`. The search itself is up to the application. |
| `notifications` | — | `{ onOpen, count? }` shows a button, with a dot while `count` (a number, ref or getter) is above 0. |
| `documentTitle` | `Page · Brand` | `(title, route) => string`, or `false` to leave the title alone. |
| `labels` | English | Texts to replace, a partial `AdminLabels`. Pass a ref or a getter to follow a change of language. |

Like a page load, a navigation starts from the top of the page and going back
returns to the previous position. Pass `scrollBehavior` to change it.

## Layout

The sidebar collapses by itself below 1100px, where the pages of a group open in a
menu beside it, and becomes a menu over the page below 768px. After a navigation
`AdminLayout` moves the focus to its `<main>`, unless the new page has focused one of
its elements. Pages provide their own `<h1>` and no other `<main>`.

`AdminLayout` has these slots. To fill them, wrap it in a component and pass that as
`masterLayout`:

| Slot | Props | Position |
| --- | --- | --- |
| `brand` | `collapsed` | The logo, inside its link: in the sidebar or, on phones, in the top bar, where `collapsed` is true, and in the menu. |
| `sidebar-header` | `collapsed` | Between the logo and the navigation. |
| `sidebar-footer` | `collapsed` | Below the navigation, always in view. |
| `topbar-actions` | — | Before the buttons of the top bar. |

```vue
<script setup lang="ts">
import { AdminLayout } from '@vue-fulgor/admin-core'
import AcmeLogo from './AcmeLogo.vue'
import UserMenu from './UserMenu.vue'
</script>

<template>
  <AdminLayout>
    <template #brand="{ collapsed }"><AcmeLogo :compact="collapsed" /></template>
    <template #sidebar-footer="{ collapsed }"><UserMenu :compact="collapsed" /></template>
  </AdminLayout>
</template>
```

Colors and sizes come from the design tokens of `@vue-fulgor/ui`. Those of the layout
start with `--vf-sidebar-`, such as `--vf-sidebar-bg` and `--vf-sidebar-width`, and
`--vf-topbar-height`.

`AdminLayout` applies the theme and mounts the toast and confirm hosts. A page of yours
outside it must call `useUiStore().initTheme()` and mount the hosts itself.

## Routes

Routes are those of Vue Router. The ones with a `component` are listed in the sidebar,
with these `meta` fields:

| Field | Effect |
| --- | --- |
| `title` | Label in the sidebar and breadcrumbs, and title of the document. Without it the route name is used as label. Pass a ref or a getter to follow a change of language. |
| `icon` | An icon name of `@vue-fulgor/ui`, its props (`{ name, size?, strokeWidth? }`), or any component. |
| `section` | Heading of the sidebar for a top-level route. Routes that name the same one are listed together. Accepts a ref or a getter, like `title`. |
| `sidebar: false` | Leaves the route and its children out of the sidebar and breadcrumb menus. Pass a ref or a getter to [change it later](#entries-that-depend-on-the-user). The page stays reachable; give it a `breadcrumb` if it sits under a listed route. |
| `masterLayout: false` | Renders a top-level route outside `masterLayout`, for example a login page. |
| `breadcrumb` | Segments added after those of the sidebar tree. |

Routes whose path contains a parameter, such as `users/:id/edit`, are never listed:
the closest listed ancestor is shown as active. A page does not inherit the `title` and
`breadcrumb` of the routes it is nested in, unless it has their same path. `sidebar` and `masterLayout` are
independent: set both to `false` to hide a standalone page.

A route with children is a group, at any depth. It needs no `component`, and it is not
a link: to list a page at its own path, add a child with an empty path.

```ts
{
  path: 'settings',
  meta: { title: 'Settings', icon: 'settings', section: 'Account' },
  children: [
    { path: '', component: GeneralPage, meta: { title: 'General' } },
    { path: 'team', component: TeamPage, meta: { title: 'Team' } },
  ],
}
```

### Entries that depend on the user

With a ref or a getter in `sidebar`, an entry appears and disappears while the application
runs. A group left without entries goes away too, unless it has a `component`. An empty
answer, such as the role of a user still loading, hides the entry.

Hiding an entry does not protect its page: add a guard to the router, before mounting the
application, and check the permissions on the server.

```ts
const isAdmin = computed(() => session.user?.role === 'admin')

const admin = createAdminCore({
  // ...
  routes: [
    {
      path: 'audit',
      name: 'audit',
      component: () => import('./pages/AuditPage.vue'),
      meta: { title: () => t('audit'), icon: 'fileText', sidebar: isAdmin },
    },
  ],
})

admin.router.beforeEach((to) => {
  if (to.name === 'audit' && !isAdmin.value) return '/home'
})
```

Here `session` is the reactive state of your application and `t` the function of your
translation library. A Pinia store can be read inside a getter, which first runs after
Pinia is installed: `sidebar: () => useSessionStore().isAdmin`.

`useAdminCore().routes` is the resulting tree, as a computed ref.

### Breadcrumbs

They start from the home page and follow the sidebar tree. Use `meta.breadcrumb` for the
segments of detail and edit pages:

```ts
import { crudLabel } from '@vue-fulgor/admin-core'

// Home > Users > Edit user
{
  path: 'users/:id/edit',
  component: EditUserPage,
  meta: { breadcrumb: [crudLabel('id', { entity: 'user' })] },
}
```

It accepts label strings or `ExtraBreadcrumb` objects, with a `label` and an optional
`path`, static or computed from the route: with a function, a `label` also follows a change
of language. Omit `path` for the current page. A page that
is not listed and has no `breadcrumb` ends with its `title`.

## Theme and sidebar state

Colors, corners, sizes and fonts are design tokens: see `THEMING.md` of `@vue-fulgor/ui`.
The `--vf-sidebar-*` and `--vf-topbar-height` ones are of this layout.

`useUiStore()` exposes `theme`, `resolvedTheme` (with `system` resolved), `setTheme()`,
`toggleTheme()`, `sidebarCollapsed`, `toggleSidebar()`, `mobileSidebarOpen`, and
`closeMobileSidebar()`. The theme is saved in `localStorage`.

## Logo

`VueFulgorLogo` draws the VueFulgor logo inline, with the current text color and
the `--vf-color-accent` token. Props: `variant` (`full`, the default, or `mark`),
`size` (height in pixels, `32`), and `label` (accessible name, `VueFulgor`; pass
an empty string when the logo is decorative).
