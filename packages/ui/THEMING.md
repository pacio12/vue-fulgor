# Theming

A theme is one CSS file that gives new values to the design tokens: CSS variables that start
with `--vf-`. No component has to be changed or copied.

## Write a theme

1. Create a file, such as `src/theme.css`:

   ```css
   /* Both themes, then the light values */
   :root,
   [data-theme] {
     --vf-radius-md: 4px;

     --vf-color-primary: #0f766e;
     --vf-color-primary-hover: #115e59;
     --vf-color-on-primary: #ffffff;
     --vf-color-primary-soft: #d9f2ee;
     --vf-color-primary-text: #115e59;
     --vf-sidebar-active-bg: #cfeae6;
     --vf-sidebar-active-text: #134e4a;
     --vf-chart-base: #3f9c93;
   }

   /* Dark theme */
   [data-theme="dark"] {
     --vf-color-primary: #5eead4;
     --vf-color-primary-hover: #99f6e4;
     --vf-color-on-primary: #042f2e;
     --vf-color-primary-soft: #11403d;
     --vf-color-primary-text: #99f6e4;
     --vf-sidebar-active-bg: #134e4a;
     --vf-sidebar-active-text: #ccfbf1;
     --vf-chart-base: #2b8a80;
   }
   ```

2. Import it in the main stylesheet, after the packages:

   ```css
   @import "tailwindcss";
   @import "@vue-fulgor/ui/tailwind.css"; /* or @vue-fulgor/admin-core/tailwind.css */
   @import "./theme.css";
   ```

These are the tokens that hold the brand color: for many products they are enough.

Three rules:

- **Do not wrap the file in `@layer`.** The default values are in a layer, and rules outside
  layers always win over them.
- **Every color of the first block needs a value in the dark one too**, or the light value
  is used in both themes. Sizes, radii and fonts are usually the same and stay in the first.
- **Change the semantic tokens listed below, not the palette** (`--vf-blue-700`,
  `--vf-gray-50`): the palette is not part of the public API.

## Without admin-core

`@vue-fulgor/admin-core` chooses between light and dark, and colors the page. An application
that only uses `@vue-fulgor/ui` does both:

- Set `data-theme="dark"` on `<html>` for the dark theme. Without it the light one is used.
  The attribute also works on a part of the page, but menus, dialogs and toasts are added to
  `<body>` and keep the theme of the page.
- The package does not style the page itself. Add this to the main stylesheet:

  ```css
  body {
    background: var(--vf-color-bg);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
  }
  ```

## Fonts

The packages do not include fonts. They look for Geist and use the font of the system when
it is not there. To add it:

```sh
npm install @fontsource-variable/geist @fontsource-variable/geist-mono
```

```ts
// main.ts
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
```

For another font, load it and name it in the theme:

```css
:root {
  --vf-font-sans: "Inter Variable", ui-sans-serif, system-ui, sans-serif;
}
```

## Tokens

The default values are in [`src/assets/tokens.css`](./src/assets/tokens.css). Colors are also
Tailwind classes in the `vf` namespace: `--vf-color-surface` is `bg-vf-surface`,
`--vf-sidebar-bg` is `bg-vf-sidebar-bg`.

### Surfaces and text

| Token | Used for |
| --- | --- |
| `--vf-color-bg` | Background of the page, where [the layout or the application](#without-admin-core) applies it |
| `--vf-color-surface` | Cards, fields, top bar, panels |
| `--vf-color-surface-muted` | Table headers, hovered items, neutral badges |
| `--vf-color-border` | Decorative lines |
| `--vf-color-border-control` | Borders of fields and secondary buttons |
| `--vf-color-text` | Text |
| `--vf-color-text-muted` | Secondary text |
| `--vf-color-focus` | Focus outline. Follows the primary color |
| `--vf-color-overlay` | Behind dialogs |

### Brand

| Token | Used for |
| --- | --- |
| `--vf-color-primary` | Main buttons, selected controls |
| `--vf-color-primary-hover` | The same, under the pointer |
| `--vf-color-on-primary` | Text on the two above |
| `--vf-color-primary-soft` | Light background: badges, selected rows |
| `--vf-color-primary-text` | Primary color as text, on surfaces and on the soft one |
| `--vf-color-accent` | Mark of the active sidebar entry, logo. Decorative only |

### States

Each state has five tokens, with the same meaning as those of the primary color.

| State | Tokens |
| --- | --- |
| Success | `--vf-color-success`, `--vf-color-success-hover`, `--vf-color-on-success`, `--vf-color-success-text`, `--vf-color-success-soft` |
| Warning | `--vf-color-warning`, `--vf-color-warning-hover`, `--vf-color-on-warning`, `--vf-color-warning-text`, `--vf-color-warning-soft` |
| Danger | `--vf-color-danger`, `--vf-color-danger-hover`, `--vf-color-on-danger`, `--vf-color-danger-text`, `--vf-color-danger-soft` |
| Info | `--vf-color-info`, `--vf-color-info-hover`, `--vf-color-on-info`, `--vf-color-info-text`, `--vf-color-info-soft` |

### Sidebar, top bar and charts

| Token | Used for |
| --- | --- |
| `--vf-sidebar-bg` | Background of the sidebar, and around the content panel |
| `--vf-sidebar-text` | Entries |
| `--vf-sidebar-text-strong` | Logo, open groups, hovered entries |
| `--vf-sidebar-active-bg`, `--vf-sidebar-active-text` | The current page |
| `--vf-sidebar-focus` | Focus outline. Follows `--vf-color-focus`: change it when the sidebar is dark in the light theme |
| `--vf-sidebar-width`, `--vf-sidebar-width-collapsed` | Widths |
| `--vf-topbar-height` | Height |
| `--vf-chart-base` | Bars and areas of the charts you add: the package has none. The primary color highlights one |

### Shape and size

| Token | Used for |
| --- | --- |
| `--vf-radius-sm` | Checkboxes, tabs, menu items, small buttons |
| `--vf-radius-md` | Buttons, fields, menu panels, sidebar entries |
| `--vf-radius-lg` | Cards, dialogs, panels |
| `--vf-radius-full` | Pills, avatars |
| `--vf-control-height-sm`, `--vf-control-height-md`, `--vf-control-height-lg` | Buttons and fields. On touch screens `md` is as tall as `lg`: a theme that changes `md` must keep at least 44px there, with `@media (pointer: coarse)` |
| `--vf-shadow-overlay` | Menus, dialogs, toasts. Cards have a border instead |
| `--vf-focus-width`, `--vf-focus-offset` | Focus outline |

### Text

| Token | Used for |
| --- | --- |
| `--vf-font-sans`, `--vf-font-mono` | Text and code |
| `--vf-text-xs`, `--vf-text-sm`, `--vf-text-md`, `--vf-text-lg` | From notes to card titles |
| `--vf-text-xl` | Page titles |
| `--vf-text-2xl` | Large figures in your pages: no component uses it |
| `--vf-font-weight-regular`, `--vf-font-weight-medium`, `--vf-font-weight-semibold` | Weights |

### Motion and layers

| Token | Used for |
| --- | --- |
| `--vf-duration-fast`, `--vf-duration-base`, `--vf-ease` | Transitions. The durations are 0 when the device asks for reduced motion: a theme that changes them must do the same |
| `--vf-z-sticky`, `--vf-z-overlay`, `--vf-z-toast` | Stacking order. Overlays are ordered among themselves by the package |

## Contrast

The default values meet WCAG 2.2 AA in both themes. Check these pairs when you change a color,
in the light theme and in the dark one.

At least **4.5:1**, because they are text:

| Text | On |
| --- | --- |
| `color-text`, `color-text-muted`, `color-primary-text` | `color-bg`, `color-surface`, `color-surface-muted` |
| `color-on-primary` | `color-primary`, `color-primary-hover` |
| `color-primary-text`, `color-text`, `color-text-muted` | `color-primary-soft` |
| The `-text` of a state | The three surfaces, and its own `-soft` |
| `color-text` | The `-soft` of every state: alerts and toasts |
| The `on-` of a state | The state, and its `-hover` |
| `sidebar-text`, `sidebar-text-strong` | `sidebar-bg` |
| `sidebar-active-text` | `sidebar-active-bg` |

At least **3:1**, because they show where something is:

| Color | On |
| --- | --- |
| `color-border-control`, `color-focus` | `color-bg`, `color-surface`, `color-surface-muted` |
| `sidebar-focus` | `sidebar-bg` |
| `chart-base` | `color-bg`, `color-surface` |

`color-border` and `color-accent` are decorative and have no minimum. `color-warning` is too
light to be seen on white by itself: always write the state next to it.

## A complete example

This theme changes the brand, the neutral colors, the corners, and has a dark sidebar in the
light theme too. In this repository the starter shows it, in *Settings → Appearance*.

```css
/* Both themes, then the light values: every color here has a dark one below. */
:root,
[data-theme] {
  --vf-radius-sm: 2px;
  --vf-radius-md: 3px;
  --vf-radius-lg: 5px;

  --vf-color-bg: #fdfbfd;
  --vf-color-surface: #ffffff;
  --vf-color-surface-muted: #f6f0f5;
  --vf-color-border: #e8dde6;
  --vf-color-border-control: #8d7a8a;
  --vf-color-text: #271a24;
  --vf-color-text-muted: #67566a;

  --vf-color-primary: #8a2a6b;
  --vf-color-primary-hover: #6e1f55;
  --vf-color-on-primary: #ffffff;
  --vf-color-primary-soft: #f8e6f2;
  --vf-color-primary-text: #74205a;
  --vf-color-accent: #ff8a5c;

  /* A dark sidebar in the light theme: it needs a focus color of its own. */
  --vf-sidebar-bg: #2b1026;
  --vf-sidebar-text: #cdb0c5;
  --vf-sidebar-text-strong: #fbf3f9;
  --vf-sidebar-active-bg: #532046;
  --vf-sidebar-active-text: #ffffff;
  --vf-sidebar-focus: #ee9bd0;

  --vf-chart-base: #b96fa0;
}

[data-theme="dark"] {
  --vf-color-bg: #170d15;
  --vf-color-surface: #20141e;
  --vf-color-surface-muted: #2e1d2a;
  --vf-color-border: #3f2a3a;
  --vf-color-border-control: #907589;
  --vf-color-text: #f3e9f0;
  --vf-color-text-muted: #b9a3b3;

  --vf-color-primary: #ee9bd0;
  --vf-color-primary-hover: #f8c6e4;
  --vf-color-on-primary: #2a0a1f;
  --vf-color-primary-soft: #4b1a3c;
  --vf-color-primary-text: #f8c6e4;
  --vf-color-accent: #ff9a70;

  --vf-sidebar-bg: #0f070d;
  --vf-sidebar-text: #bfa5b7;
  --vf-sidebar-text-strong: #f3e9f0;
  --vf-sidebar-active-bg: #4b1a3c;
  --vf-sidebar-active-text: #fbddf0;
  --vf-sidebar-focus: #ee9bd0;

  --vf-chart-base: #a05787;
}
```
