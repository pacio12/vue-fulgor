# @vue-fulgor/ui

VueFulgor's reusable Vue 3 component library.

## Install

```sh
npm install @vue-fulgor/ui
```

For the utility classes used by the components, configure Tailwind CSS 4 in
Vite:

```sh
npm install -D tailwindcss @tailwindcss/vite
```

Import the component styles and the Tailwind entry point once in the application
stylesheet:

```css
@import "tailwindcss";
@import "@vue-fulgor/ui/tailwind.css";
@import "@vue-fulgor/ui/style.css";
```

The Tailwind entry point scans the package components for utility classes and
loads VueFulgor's design tokens. Configure Tailwind CSS 4 in the consuming app.
Components and types are imported from `@vue-fulgor/ui`.
