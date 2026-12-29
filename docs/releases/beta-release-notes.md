# VueFulgor 0.1.0 beta — release notes draft

The first release of VueFulgor on npm: a component library and an admin layout for
Vue 3. It is beta software, intended for evaluation and feedback: features and public
APIs may change before a stable release.

## Packages

- **`@vue-fulgor/ui`** — Form controls, buttons, cards, dialogs, dropdowns, tabs,
  notifications, and a data table with search, filters, sorting, selection, and
  pagination, in the browser or on the server.
- **`@vue-fulgor/admin-core`** — A responsive layout with sidebar, top bar, and
  breadcrumbs, built from the routes of the application. Entries can depend on the
  role of the user, and every text can be translated.

Both have light and dark themes made of design tokens, which one CSS file can change,
and include their TypeScript types.

## Requirements

- Vue 3.5 and Tailwind CSS 4.
- For `admin-core`, Vue Router 5, or 4 from 4.6.4, and Pinia 4 or 3.

## Getting started

- [Set up the admin layout](../../packages/admin-core/README.md#install)
- [Set up the components alone](../../packages/ui/README.md#install)
- [Component reference](../../AGENTS.md)
- [Theming guide](../../packages/ui/THEMING.md)

The repository also has a [starter application](../../README.md#run-the-starter) with a
dashboard, a project workspace, a user table, and a showcase of the components. It is a
demo, and is not published on npm.

## Beta notes

- Pin the exact version if you need stability: a new `0.x` release may change the APIs.
- Report bugs and suggest improvements through
  [GitHub Issues](https://github.com/pacio12/vue-fulgor/issues).
