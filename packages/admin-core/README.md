# @vue-fulgor/admin-core

Admin layout, routing helpers, navigation, and theme support for VueFulgor.

## Install

```sh
npm install @vue-fulgor/admin-core @vue-fulgor/ui vue vue-router pinia
```

Configure Tailwind CSS 4 with the Vite plugin:

```sh
npm install -D tailwindcss @tailwindcss/vite
```

Import the package styles and Tailwind entry point once in the application
stylesheet:

```css
@import "tailwindcss";
@import "@vue-fulgor/admin-core/tailwind.css";
@import "@vue-fulgor/ui/style.css";
@import "@vue-fulgor/admin-core/style.css";
```

Configure Tailwind CSS 4 in the consuming app, install Pinia with
`app.use(createPinia())`, and register the admin plugin returned by
`createAdminCore()` with `app.use(admin)`.

### Routes and breadcrumbs

Route paths and `homePath` are normalized for breadcrumb matching, so leading
slashes are optional. Routes already present in the sidebar tree derive their
breadcrumb labels from `meta.title`. Use `meta.breadcrumb` for additional
segments on detail or edit routes:

```ts
import { createAdminCore, crudLabel } from '@vue-fulgor/admin-core'
import { createWebHistory } from 'vue-router'

const admin = createAdminCore({
  history: createWebHistory(),
  homePath: '/home',
  routes: [
    {
      path: 'home',
      component: HomePage,
      meta: { title: 'Home' },
    },
    {
      path: 'users/:id/edit',
      component: EditUserPage,
      meta: {
        title: 'Edit user',
        breadcrumb: [
          { label: 'Users', path: '/users' },
          crudLabel('id', { entity: 'user' }),
        ],
      },
    },
  ],
})
```

`meta.breadcrumb` accepts an array of label strings or `ExtraBreadcrumb`
objects. Objects can provide a static or route-dependent `label`, an optional
static or route-dependent `path`, and an optional icon. Omit `path` for the
current (non-navigable) segment. `BreadcrumbItem`, `BreadcrumbMeta`, and
`ExtraBreadcrumb` are exported types.
