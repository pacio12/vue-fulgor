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
