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

### Layout and sidebar

Set these `meta` fields on a route to control where it appears:

| Field | Effect |
| --- | --- |
| `sidebar: false` | Leaves the route out of the sidebar and breadcrumb menus. The page stays reachable; give it a `meta.breadcrumb` if it sits under a listed route. |
| `masterLayout: false` | On a top-level route, renders the page outside `masterLayout`, for example a login page. Omit it to render inside the layout. |

Routes whose path contains a parameter, such as `users/:id/edit`, are never
listed in the sidebar. The two fields are independent: set both to hide a
standalone page from the sidebar. `AdminLayout` applies the saved theme and
mounts the toast and confirm hosts, so a standalone page that needs them must
call `useUiStore().initTheme()` and mount the hosts itself.

### Logo

`VueFulgorLogo` draws the VueFulgor logo inline, with the current text color and
the `--vf-color-accent` token. Props: `variant` (`full`, the default, or `mark`),
`size` (height in pixels, `32`), and `label` (accessible name, `VueFulgor`; pass
an empty string when the logo is decorative).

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
