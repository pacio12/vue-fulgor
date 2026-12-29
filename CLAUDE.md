# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The `@vue-fulgor/ui` API reference (props, events, slots, icon names) and the rules for using it live in AGENTS.md:

@AGENTS.md

## Commands

Run from the repository root with pnpm (CI uses pnpm 11 and Node 22).

```bash
pnpm install
pnpm build:libs   # build ui, then admin-core; required before the first `pnpm dev`
pnpm dev          # starter app on http://localhost:5173
pnpm prod         # exactly what CI runs: lint, build:libs, typecheck, test, starter build
```

- One package: `pnpm --filter @vue-fulgor/ui typecheck` (also `lint`, `build`, `test`; the other packages are `@vue-fulgor/admin-core` and `@vue-fulgor/starter`).
- One file: `pnpm exec eslint path/to/File.vue`.
- Unit tests use Vitest with jsdom in `packages/ui` and `packages/admin-core`, as `*.test.ts` files next to the source. One file: `pnpm --filter @vue-fulgor/ui exec vitest run src/path/File.test.ts`. The starter has no tests.
- There is no Storybook: the *Components* page of the starter shows every component. Add new ones, and new variants, there.

## Architecture

Dependencies go one way: `apps/starter` → `packages/admin-core` → `packages/ui`. The root `index.html`, `vite.config.ts` and `tsconfig.app.json` are not used by the workspace scripts; the live app is `apps/starter`.

### Source versus `dist`

`dist/` is gitignored, and what consumes it depends on the command:

- `pnpm dev`: `apps/starter/vite.config.ts` aliases the two package entry points to their `src/index.ts`, so component edits hot-reload. The `style.css` imports in `main.ts` still resolve to `dist/index.css`, so a fresh clone fails until `pnpm build:libs` has run.
- Starter typecheck and build, and admin-core's imports from `@vue-fulgor/ui`, resolve through package `exports` to `dist`. After changing a library's public API or types, rebuild it before typechecking its consumers, otherwise they see the old types. That is why `prod` builds the libraries before typechecking.

Anything a consumer needs must be exported from the package's `src/index.ts`. New runtime dependencies of a library also belong in `rollupOptions.external` in its `vite.config.ts`.

### admin-core: routes and options drive everything

`createAdminCore(options)` (`packages/admin-core/src/core/createAdminCore.ts`) creates the router and returns a Vue plugin. It nests the routes under `masterLayout` at `/`, and normalizes them into an `AdminRoute[]` tree provided by injection (`useAdminCore()`). The sidebar and breadcrumbs both render from that tree, so navigation is changed by editing the routes in `apps/starter/src/main.ts`. Pinia must also be installed, for `useUiStore`. Options and slots are documented in `packages/admin-core/README.md`: update it when they change.

Behaviors to know when adding routes:

- Routes with a `component` appear in the sidebar, labelled by `meta.title` with `meta.icon`, unless they set `meta.sidebar: false` or have a parameter in their path. Excluded routes, and their children, are also absent from the breadcrumb tree.
- `meta.title`, `meta.section` and `meta.sidebar` can be refs or getters: read them with `toValue()`, inside something reactive. The tree is a computed ref, rebuilt when they change, so its entries are new objects: use `AdminRoute.id` as key, not the position.
- A route with listed children is a group, at any depth: it opens them and is not a link itself. It can do without a `component`. To list the page at its own path, give it a child with an empty path.
- Paths are joined as the router does, and `AdminRoute.path` is always the full one. `findTrail()` (`src/router/index.ts`) gives the entries that lead to the current page: a page out of the tree belongs to its closest ancestor in it. The active entry and the breadcrumbs both use it.
- `meta.section` is the sidebar heading of a top-level route; routes naming the same one are listed together.
- `meta.masterLayout: false` on a top-level route renders it outside the layout, without the toast/confirm hosts that `AdminLayout` provides. The starter's `App.vue` initializes the theme for these pages.
- `meta.breadcrumb` adds segments after those of the tree. Use `crudLabel()` for shared create/edit routes.
- `route.meta` merges what the parents declare. For the title and breadcrumbs of a page use `getPageTitle()` and `resolveBreadcrumbs()`, which read its own record.
- `meta` is typed by an augmentation of `RouteMeta` in `src/router/types.ts`.

`AdminLayout` already mounts `UiToastViewport` and `UiConfirmDialogHost`. Do not mount them again in pages; `useToast()` and `useConfirm()` use module-level shared state. It also renders the page's `<main>` and moves the focus to it after a navigation: pages provide their own `<h1>`, not another `<main>`.

To fill the slots of `AdminLayout`, wrap it in a component and pass that as `masterLayout`, as `apps/starter/src/layouts/DemoLayout.vue` does. Every text of the layout is in `src/core/labels.ts`. The widths at which the sidebar collapses (1100px) and becomes a phone menu (768px) are in `src/stores/ui.ts`, and repeated in the styles that depend on them: change both.

### Styling and theming

- Components use Tailwind 4 utilities together with CSS variables. Tokens are in `packages/ui/src/assets/tokens.css`, all prefixed with `--vf-`: a new color needs light and dark values, an entry in `tailwind-theme.css`, and its pairs in `tokens.test.ts`, which checks contrast.
- Themes are explained in `packages/ui/THEMING.md`, for the users of the library. `tokens.test.ts` checks that it names every token and that its example is `apps/starter/src/themes/plum.css`: change both together.
- Inside the sidebar `--vf-color-focus` takes the value of `--vf-sidebar-focus`, so that a theme can have a dark sidebar in light mode.
- Styles are layered as `properties, theme, base, components, utilities`. Every `<style>` block of the libraries is wrapped in `@layer components` (checked by `layers.test.ts`), so a utility on the same element always wins, including over a modifier class. `layers.css` must stay the first import of each `src/index.ts`: it fixes the layer order.
- Dark mode is the `data-theme` attribute on `<html>`, set by `useUiStore` (light, dark or system, persisted in `localStorage`). Tailwind's `dark:` variant is not wired to it; use tokens or `[data-theme="dark"]` selectors.
- Each package's `tailwind.css` declares `@source "./src"` so consumers generate the utilities used in library components. admin-core's file imports ui's.

### Fields and overlays

- Form controls share `useField` (ids, messages, where attributes go), `UiFieldMessage` and the classes in `assets/field.css`. Checkbox, radio and switch also share `UiChoice`.
- Everything that opens above the page uses `useOverlay` (order, Escape, scroll lock, focus) and, when anchored to a button, `useFloatingPanel`. Bind the returned `zIndex`; do not write z-index values, use the `--vf-z-*` tokens.
- Template refs of an overlay are empty while its leave transition runs, and tests stub transitions by default: test focus with `stubs: { transition: false }` too.

### Data tables

`UiDataTable` composes the toolbar, `UiBaseTable` and pagination around a TanStack Table instance. Column `meta` typings (`filterable`, `filterType`, `align`, ...) are a module augmentation in `types.ts`, not in a `.d.ts` file, which would not reach the published types. `UiTable` is the light alternative with cell slots; both share `assets/table.css`.

## Conventions

- When changing a public component API or adding an icon (`packages/ui/src/icons/index.ts`), update AGENTS.md, which is the published reference for assistants: `prepack` copies it into the ui package, so write its paths relative to that package.
- Starter pages are working examples (see `apps/starter/PRODUCT.md`): use public library components rather than custom UI, and keep sample data in a separate `*.data.ts` module next to the page.
