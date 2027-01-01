
# VueFulgor
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/img/logo-dark.svg" />
    <img src="./docs/img/logo-light.svg" alt="VueFulgor" width="360" />
  </picture>
</p>

> **Beta:** VueFulgor is under active development. Features and public APIs may change between releases. Please report bugs and share feedback through [GitHub Issues](https://github.com/pacio12/vue-fulgor/issues).

**A Vue 3 admin starter and component library for building clear, responsive interfaces.**

VueFulgor is a pnpm monorepo with a reusable UI package, admin layout and navigation, and a starter application that demonstrates them in a working dashboard.

<p align="center">
  <img src="./docs/img/dashboard.png" alt="VueFulgor operations dashboard" />
</p>

The same page with another theme: only the values of the design tokens change.

<p align="center">
  <img src="./docs/img/theme.png" alt="The same dashboard with a plum theme and a dark sidebar" />
</p>

The starter also includes a component showcase and a user-management table with search, filtering, row selection, and pagination.

<p align="center">
  <img src="./docs/img/components.png" alt="VueFulgor UI components showcase" />
</p>

The Projects page shows a practical in-memory workspace for filtering, editing, exporting, selecting, and bulk-updating project activities.

<p align="center">
  <img src="./docs/img/projects.png" alt="VueFulgor projects and activities workspace" />
</p>

## Features

- **Reusable UI components** — Typed form controls, buttons, badges, cards, dialogs, dropdowns, tabs, feedback components, and more.
- **Admin shell** — Responsive sidebar and top bar, breadcrumbs, theme controls, and a navigation built from the routes that can follow the role and the language of the user.
- **DataTable** — Sorting, filtering, row selection, pagination, and custom cell rendering, powered by TanStack Table.
- **Themes** — Light and dark themes made of design tokens: [one CSS file](./packages/ui/THEMING.md) changes colors, corners, sizes, and fonts everywhere.
- **Typed by default** — Vue 3, TypeScript, the Composition API, and `<script setup>`.
- **Workspace monorepo** — Separate packages for UI components and admin-specific building blocks, with an integrated starter app.
- **AI-ready development guidance** — An agent-agnostic reference helps AI assistants understand the component APIs and build consistently with VueFulgor.

## AI-assisted development

VueFulgor includes `AGENTS.md`, a practical guide for AI coding assistants working in this repository or in an application that uses the library. It documents the public components, props, events, slots, composables, types, and recommended usage patterns, with examples that can be adapted to real features.

The guide is written in Markdown and is not tied to a specific AI provider. An assistant that can read project files can use it as shared context to discover the library's APIs, generate more consistent code, and reduce guesswork during implementation. It is also published with the package: in your application, mention `node_modules/@vue-fulgor/ui/AGENTS.md` in the project's own instructions for the assistant.

## Tech stack

- [Vue 3](https://vuejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TanStack Table](https://tanstack.com/table/)
- [Vue Router](https://router.vuejs.org/)
- [Vite](https://vite.dev/)
- [pnpm workspaces](https://pnpm.io/workspaces)

## Getting started

### In your application

For the admin layout and the components, in a Vue 3 project with Vite:

```bash
npm install @vue-fulgor/admin-core @vue-fulgor/ui vue vue-router pinia
npm install -D tailwindcss @tailwindcss/vite
```

Then follow the [setup of admin-core](./packages/admin-core/README.md#install): the Tailwind plugin for Vite, two stylesheets to import and the routes of your pages.

To use the components alone, install only `@vue-fulgor/ui` and follow [its setup](./packages/ui/README.md#install). [AGENTS.md](./AGENTS.md) documents every component.

### Run the starter

The starter is the demo application of this repository. It requires Node.js 22.13+, 24, or 26+, and pnpm 9+.

```bash
git clone https://github.com/pacio12/vue-fulgor.git
cd vue-fulgor
pnpm install
pnpm build:libs
pnpm dev
```

`pnpm build:libs` generates the package stylesheets that the starter imports. Run it before the first `pnpm dev`.

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173).

## Starter application

The starter app in `apps/starter` is a working reference for the workspace packages. It includes:

- **Home** — An operations dashboard with metrics, a chart, alerts, maintenance, and device status, filtered by site and period.
- **Components** — An interactive showcase of the `@vue-fulgor/ui` components.
- **Tables** — A user-management example with search, column filters, row selection, and pagination.
- **Projects** — A project-activity workspace with filters, row selection, bulk updates, editing, export, and resettable sample data in a separate module.
- **Settings** — Nested pages, with a choice between two themes in *Appearance*.

## Workspace structure

```text
vue-fulgor/
├── apps/
│   └── starter/          # Demo application and example pages
├── packages/
│   ├── admin-core/       # Admin layout, navigation, routes, and breadcrumbs
│   └── ui/               # Reusable UI components and DataTable
├── package.json          # Workspace scripts and configuration
└── pnpm-workspace.yaml   # pnpm workspace definition
```

### `@vue-fulgor/ui`

Reusable Vue components, shared styles, and design tokens. The [theming guide](./packages/ui/THEMING.md) lists the tokens and shows how to write a theme. Components are exported from the package entry point and can be imported by name:

```vue
<script setup lang="ts">
import { UiButton, UiInput } from '@vue-fulgor/ui'
</script>

<template>
  <div class="space-y-4">
    <UiInput label="Project name" placeholder="My SaaS project" />
    <UiButton>Save project</UiButton>
  </div>
</template>
```

### `@vue-fulgor/admin-core`

Admin-specific building blocks built on top of the UI package, including the application layout, navigation, route integration, and breadcrumb helpers. Its [README](./packages/admin-core/README.md) documents the options.

## DataTable

`UiDataTable` uses TanStack Table for table state and data processing, while rendering and styling remain part of the VueFulgor UI system. It supports typed column definitions, sorting, filtering, client-side and manual server-side pagination, row selection, custom cell rendering, and loading and empty states.

For server-side pagination, filtering, or sorting, control the corresponding state in the application and provide the total row or page count returned by the API.

## Available commands

Run commands from the repository root.

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the starter app in development mode |
| `pnpm build` | Build the UI, admin-core, and starter packages |
| `pnpm build:ui` | Build the UI package |
| `pnpm build:core` | Build the admin-core package |
| `pnpm build:starter` | Build the starter app |
| `pnpm preview` | Preview the production build of the starter app |
| `pnpm lint` | Run ESLint across the workspace |
| `pnpm typecheck` | Run TypeScript checks across the workspace |
| `pnpm test` | Run the unit tests of the packages |
| `pnpm prod` | Run lint, type checks, unit tests, and production builds |

## Feedback

Report bugs and suggest improvements through [GitHub Issues](https://github.com/pacio12/vue-fulgor/issues).

## Premium edition

A Premium edition is in development and is intended to add capabilities for building more complete, production-oriented applications. Areas being explored include advanced server-side table workflows, typed API integrations, and authentication and authorization.

These features are not part of the current edition. The Premium scope is still in development and may change. The Premium edition will be distributed from a separate repository under a commercial license and will require a paid license. This repository's MIT license does not grant rights to Premium code.

## License

This repository and its free edition are available under the [MIT License](./LICENSE). You may use, modify, and redistribute this code under the terms of that license, including for commercial purposes. The separate Premium edition is not covered by this license; using its code requires purchasing a separate commercial license.
