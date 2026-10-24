# VueFulgor - Admin Starter Kit · Vue 3 + Tailwind CSS

  <img src="./packages/admin-core/src/assets/logo-complete.svg" alt="VueFulgor" width="420" />

  <h1>VueFulgor</h1>

  <p>
    <strong>A refined Vue 3 UI kit and admin starter.</strong><br />
    Build polished products with clarity, speed and control.
  </p>

An opinionated admin starter kit for internal tools and SaaS applications. It combines a reusable, typed UI library with a complete admin shell and a scalable pnpm monorepo structure.

<p align="center">
  <img src="./docs/img/dashboard.png"/>
  <img src="./docs//img/components.png"/>
</p>

> **Project status:** Active development. APIs and package boundaries may change before the first stable release.

## Features

- **Reusable UI kit** — Typed components such as buttons, inputs, selects, textareas, modals, alerts, toasts, tabs, and more.
- **Ready-to-use admin shell** — Navbar, sidebar, main content area, breadcrumbs, responsive navigation, and scroll management.
- **Themeable design system** — Tailwind CSS utilities backed by shared design tokens for colors, typography, spacing, borders, and shadows.
- **Advanced DataTable** — Built on TanStack Table, with sorting, filtering, client-side or server-side pagination, and action columns.
- **Type-safe development** — Vue 3, TypeScript, the Composition API, and `<script setup>` throughout the project.
- **Monorepo architecture** — Clear separation between the starter application, UI components, and admin-specific building blocks.
- **Dark mode support** — Available when enabled by the application theme configuration.

## Tech Stack

- [Vue 3](https://vuejs.org/) — Composition API and Single-File Components
- [TypeScript](https://www.typescriptlang.org/) — Static typing
- [Tailwind CSS](https://tailwindcss.com/) — Utility-first styling and design tokens
- [TanStack Table](https://tanstack.com/table/) — Headless table and data-grid logic
- [Vue Router](https://router.vuejs.org/) — Client-side routing
- [Vite](https://vite.dev/) — Development server and build tooling
- [pnpm](https://pnpm.io/) — Package manager and workspace support

## Requirements

- Node.js 22 LTS or a compatible version declared in `package.json` or `.nvmrc`
- pnpm, preferably the version declared in the root `package.json` through the `packageManager` field
- Git

Check your local versions:

```bash
node --version
pnpm --version
git --version
```

If pnpm is not installed, follow the [official installation guide](https://pnpm.io/installation).

## Getting Started

### Clone the repository

```bash
git clone <repository-url> admin-starter-kit
cd admin-starter-kit
```

### Install dependencies

```bash
pnpm install
```

### Start development

From the monorepo root:

```bash
pnpm dev
```

Open the URL printed in the terminal, usually [http://localhost:5173](http://localhost:5173).

The starter application includes a demo dashboard and example pages for the shared components.

## Project Structure

```text
admin-starter-kit/
├── apps/
│   └── starter/          # Demo application, router configuration, and example pages
├── packages/
│   ├── admin-core/       # Admin shell, navigation, routes, and breadcrumbs
│   └── ui/               # Reusable UI components and DataTable
├── package.json          # Root scripts and workspace configuration
├── pnpm-workspace.yaml   # pnpm workspace definition
└── README.md
```

### `packages/ui`

Contains framework-level UI primitives and reusable components. Components should remain independent from application-specific business logic so they can be reused across multiple admin applications.

Typical responsibilities include:

- Form controls and validation states
- Feedback components such as alerts, modals, and toasts
- Navigation components such as tabs
- Data display components, including DataTable
- Shared styles, variants, and design tokens

### `packages/admin-core`

Contains reusable admin-specific building blocks that sit above the base UI package.

Typical responsibilities include:

- Admin layout and shell
- Sidebar and navbar configuration
- Breadcrumb generation
- Route metadata and navigation helpers
- Shared admin conventions

### `apps/starter`

Provides a working reference application and development environment for the packages.

Typical responsibilities include:

- Application entry point
- Vue Router configuration
- Demo dashboard
- Component examples
- Integration examples for admin-core and the UI kit

## Available Scripts

Run commands from the monorepo root.

| Command | Description |
| --- | --- |
| `pnpm dev` | Starts the starter application in development mode |
| `pnpm build` | Builds all packages and applications for production |
| `pnpm typecheck` | Runs TypeScript checks across the workspace |
| `pnpm lint` | Runs the configured linters |
| `pnpm test` | Runs the test suite |

> Keep this table aligned with the scripts defined in the root `package.json`. Remove commands that are not yet available.

## Using the UI Kit

Import components from the UI workspace package using the package name declared in `packages/ui/package.json`:

```vue
<script setup lang="ts">
import { UiButton, UiInput } from '<ui-package-name>'
</script>

<template>
  <div class="space-y-4">
    <UiInput label="Project name" placeholder="My SaaS project" />
    <UiButton>Save project</UiButton>
  </div>
</template>
```

Replace `<ui-package-name>` with the actual package name before publishing the repository.

## DataTable

The DataTable package uses TanStack Table as a headless state and data-processing layer while keeping rendering and styling inside the project design system.

Supported use cases include:

- Typed column definitions
- Sorting and filtering
- Client-side pagination
- Manual server-side pagination
- Row-level action menus
- Loading, empty, and error states
- Custom cell rendering

When pagination, filtering, or sorting is handled by an API, keep the corresponding state controlled by the application and pass the total row or page count returned by the backend.

## Design System

Shared design decisions should be represented by tokens rather than duplicated utility combinations. Keep colors, typography, spacing, radii, shadows, and component states consistent across `packages/ui` and `packages/admin-core`.

Application-specific styling belongs in `apps/starter` or in the consuming application. Reusable packages should not depend on product-specific content or business rules.

## Development Guidelines

- Use the Vue Composition API and `<script setup lang="ts">`.
- Keep component props and emitted events explicitly typed.
- Prefer composition over large, highly configurable components.
- Preserve keyboard navigation, visible focus states, and semantic HTML.
- Avoid coupling `packages/ui` to router, API, authentication, or domain logic.
- Add or update examples in `apps/starter` when introducing reusable components.
- Document breaking changes before publishing a release.

## Production Build

```bash
pnpm build
```

Before deploying, run the available quality checks:

```bash
pnpm typecheck
pnpm lint
pnpm test
```

The generated application output location depends on the Vite configuration in `apps/starter` and is commonly written to `apps/starter/dist`.

## Roadmap

### Pro Edition — Coming Soon

A commercial edition is currently in development for teams and developers who want to build production-ready admin applications faster.

Planned features include:

- **Expanded component library** — Additional UI components, advanced variants, and ready-to-use application patterns.
- **Form management and validation** — Declarative form definitions, validation rules, field states, error handling, and reusable form components.
- **Authentication and authorization** — Authentication flows, route protection, role-based access control, permissions, and authorization utilities.
- **CRUD micro-framework** — Reusable abstractions for resources, forms, tables, filters, API operations, and common CRUD workflows.

The free edition will remain a fully usable foundation, while the Pro edition will focus on reducing the time required to build real-world applications.

> The planned feature set and release schedule may change during development.

## Feedback and Contributions

Feedback, bug reports, and feature suggestions are welcome through GitHub Issues.

Code contributions will be accepted after the project's contribution and licensing process has been finalized. Before submitting a substantial pull request, please open an issue to discuss the proposed change.

By submitting a contribution, you confirm that you have the right to provide it under the applicable project license and contribution terms.

## License

A license has not been specified yet. Add a `LICENSE` file and update this section before distributing or publishing the project.