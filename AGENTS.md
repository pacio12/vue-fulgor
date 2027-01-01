# VueFulgor UI agent reference

This file is the API and usage reference for `@vue-fulgor/ui`. Use it when
writing or changing VueFulgor UI code.

It is also published in the package. The paths below are relative to it:
`node_modules/@vue-fulgor/ui` in an application, `packages/ui` in the VueFulgor
repository. The admin layout and its routes are documented in the README of
`@vue-fulgor/admin-core`.

## Rules for agents

- Import public components and types from `@vue-fulgor/ui`; do not import
  component internals by file path.
- Use the component names, props, events, slots, and type values documented
  here. If an API detail is unclear or may have changed, check
  `dist/types/index.d.ts` (`src/index.ts` in the repository) and the component
  source in `src/components` before using it.
- Prefer typed props and `v-model` for controlled form state. Do not invent
  props or event names to make an example compile.
- Preserve semantic HTML and accessible labels, keyboard behavior, and focus
  states. In particular, do not put a button inside `UiDropdownTrigger`,
  because the trigger itself renders a button.
- Use the shared UI components and design tokens rather than duplicating
  component styles.

## Setup and imports

The consuming application needs Tailwind CSS 4, with its plugin in `vite.config.ts`.
Without the plugin the build does not fail, but the utility classes are missing:

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
})
```

In its main stylesheet, import the package after Tailwind:

```css
@import "tailwindcss";
@import "@vue-fulgor/ui/tailwind.css";
```

Import the compiled component styles once, from the app entry point and before
the main stylesheet:

```ts
import '@vue-fulgor/ui/style.css'
import './style.css'
```

Do not import `tailwind.css` from JavaScript: it must be part of the stylesheet
that Tailwind compiles, or the classes it declares are not generated.

Import components and types by name:

```ts
import {
  UiButton,
  UiDataTable,
  UiInput,
  type DataTableColumn,
} from '@vue-fulgor/ui'
```

`tailwind.css` loads the design tokens and scans the package for utility classes;
`style.css` contains the component styles. In the VueFulgor repository, the package
is already linked to `apps/starter`.

### Styling and tokens

- Component styles are in Tailwind's `components` layer, so utilities passed
  through `class` override them: `<UiButton class="w-full">` works.
- The package does not style `body`, headings, or other global elements.
- Design tokens are CSS variables prefixed with `--vf-`, such as
  `--vf-color-primary`, `--vf-color-surface`, `--vf-radius-md`, and
  `--vf-font-sans`. The full list is in `src/assets/tokens.css`. Use
  the semantic ones, not the raw palette (`--vf-blue-700`).
- They are also available as Tailwind classes in the `vf` namespace, such as
  `bg-vf-surface`, `text-vf-text-muted`, `rounded-vf-md`, `h-vf-control-md`, and
  `z-vf-overlay`.
- Dark values apply under `data-theme="dark"`. To change a token, declare it after
  the package import, outside any layer: under `:root, [data-theme]` for both
  themes, or under `[data-theme="dark"]` for the dark one only.
- `THEMING.md` lists every token, the contrast to respect and a complete
  theme. Give every color a value in both themes.
- The packages do not include fonts. They use Geist when the application loads it, for
  example from `@fontsource-variable/geist`, and the system font otherwise.

### Conventions shared by the components

- Colors are chosen with `variant`, sizes with `size`. Errors are always
  `danger`, never `error`.
- Form controls put `class` and `style` on their container and every other
  attribute (`placeholder`, `aria-label`, `required`, listeners) on the native
  control. They expose `focus()`. Without a `label`, pass `aria-label`.
- Texts written by the components are in English and can all be replaced through
  props: `labels` accepts a partial object, so only the changed ones are needed.
- Select, dropdown, filters and dialogs share one overlay manager: the last one
  opened is in front, Escape closes only that one, and the focus goes back to where
  it was. Do not set `z-index` on them.

## Component catalog

All components listed below are exported by `@vue-fulgor/ui`.
`UiBaseTable` and `UiConfirmDialogHost` are also exported, but are generally
used as supporting components rather than as the primary API.

### Base components

| Component | Props | Events, model, and slots |
| --- | --- | --- |
| `UiButton` | `variant`: `primary` (default), `secondary` (neutral, with a border), `ghost`, `success`, `info`, `warning`, `danger`; `size`: `sm`, `md` (default), `lg`; `block=false` (full width); `disabled=false`; `loading=false`; `icon?: IconName` | Default slot for button content. Without it the button is a square with the icon: pass `aria-label`. Native attributes and listeners are forwarded; `type` is `button` unless set, so pass `type="submit"` in forms. Loading disables the button and replaces the icon with a spinner. |
| `UiBadge` | `variant`: `neutral` (default), `primary`, `success`, `warning`, `danger`, `info` | Default slot. |
| `UiIcon` | `name: IconName`; `size=18`; `strokeWidth=2` | Hidden from screen readers unless it has an `aria-label`. Icon names are case-sensitive camelCase. See [Icon names](#icon-names). |
| `UiCard` | `title?`; `titleTag`: `h2` (default), `h3`, `h4`, `div`; `subtitle?`; `titleIcon?: IconProps` | Default slot for body. Optional `header` slot replaces the generated title/subtitle header; with neither there is no header. `titleIcon` accepts `name`, `size?`, `strokeWidth?`. |
| `UiCheckbox` | `id?`; `label?`; `hint?`; `error?`; `disabled=false`; `indeterminate=false` | `v-model: boolean`, defaults to `false`. |
| `UiSwitch` | `id?`; `label?`; `hint?`; `error?`; `disabled=false` | `v-model: boolean`, defaults to `false`. |
| `UiRadio` | `id?`; `name` (required); `value: string \| number` (required); `label?`; `hint?`; `error?`; `disabled=false` | `v-model: string \| number \| null`. Use multiple radios with the same `name` and model. |

### Form components

| Component | Props | Events, model, and notes |
| --- | --- | --- |
| `UiInput` | `id?`; `label?`; `hint?`; `error?`; `success?`; `type`: `text` (default), `password`, `number`, `email`, `date`, `url`, `tel`, `search`; `size`: `sm`, `md` (default), `lg`; `disabled=false` | `v-model: string \| number`. Slots `prefix` and `suffix` are inside the border, `prepend` and `append` outside. Native input attributes such as `placeholder`, `autocomplete`, `min`, and `max` are forwarded. |
| `UiTextArea` | `id?`; `label?`; `hint?`; `error?`; `size`: `sm`, `md` (default), `lg`; `disabled=false`; `rows=4`; `resize`: `none`, `vertical` (default), `horizontal`, `both`; `autosize=false`; `maxLength?`; `showCounter=false`; `counterText?: (length, maxLength?) => string` | `v-model: string`, defaults to `''`. Native textarea attributes such as `placeholder` are forwarded. |
| `UiSelect` | `id?`; `options` (required); `label?`; `placeholder='Select an option'`; `hint?`; `error?`; `size`: `sm`, `md` (default), `lg`; `disabled=false`; `searchable=false`; `multiple=false`; `remote=false`; `loading=false`; `debounce=300` ms; `labels?`: `search`, `clearSearch`, `loading`, `empty`, `options`, `remove(label)` | `v-model: string \| number \| (string \| number)[] \| null`; emits `search:query` with a debounced query in remote mode. Local search filters options; remote mode displays the supplied results without filtering them again. `options` may be flat or grouped: `{ label, value, disabled? }` or `{ label, options: [...] }`. |

Example:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiInput, UiSelect } from '@vue-fulgor/ui'

const name = ref('')
const department = ref<number | null>(null)
const departments = [
  { label: 'Design', value: 1 },
  { label: 'Engineering', value: 2 },
]
</script>

<template>
  <UiInput v-model="name" label="Name" placeholder="Ada Lovelace" />
  <UiSelect
    v-model="department"
    label="Department"
    :options="departments"
    searchable
  />
</template>
```

### Feedback and dialogs

| Component | Props | Events, model, and slots |
| --- | --- | --- |
| `UiAlert` | `variant`: `info` (default), `success`, `warning`, `danger`; `title?`; `dismissible=false`; `closeLabel='Close'` | Default slot for message; emits `dismiss` when the close button is pressed. Only `danger` has `role="alert"`. |
| `UiToastViewport` | `label='Notifications'`; `closeLabel='Close'` | Mount once near the application root to display notifications created with `useToast()`. |
| `UiModal` | `modelValue` (required); `title?`; `description?`; `size`: `sm`, `md` (default), `lg`, `xl`, `fullscreen`; `closeOnBackdrop=true`; `closeOnEsc=true`; `resizable=false` (adds a full screen button); `initialFocus`: `close` (default), `dialog`, or a CSS selector; `labels?`: `dialog`, `close`, `expand`, `restore` | Use `v-model` for open state; emits `close`. Default slot is modal content; optional `icon` (before the title) and `footer` slots. Without a `title`, pass `labels.dialog`. |
| `UiConfirmDialog` | `modelValue` and `title` (required); `message?`; `confirmText='Confirm'`; `cancelText='Cancel'`; `variant`: `default`, `danger`; `loading=false` (cannot be closed meanwhile); `closeOnBackdrop=true`; `closeOnEsc=true`; `labels?` as in `UiModal` | Use `v-model`; emits `confirm` and `cancel`. For promise-based confirmation, prefer `useConfirm()` instead. |
| `UiMessageDialog` | `modelValue` and `title` (required); `message?`; `buttonText='OK'`; `variant`: `info`, `success`, `warning`, `danger`; `labels?` as in `UiModal` | Use `v-model`; emits `close`. |
| `UiConfirmDialogHost` | `labels?` as in `UiModal` | Mount once in the app when using `useConfirm()`. It renders the dialog from the composable's shared state. |

Composable usage:

```vue
<script setup lang="ts">
import {
  UiButton,
  UiConfirmDialogHost,
  UiToastViewport,
  useConfirm,
  useToast,
} from '@vue-fulgor/ui'

const confirm = useConfirm()
const toast = useToast()

async function deleteItem() {
  const accepted = await confirm.confirm({
    title: 'Delete item',
    message: 'This action cannot be undone.',
    variant: 'danger',
    confirmText: 'Delete',
  })

  if (accepted) toast.success('Item deleted')
}
</script>

<template>
  <UiButton variant="danger" @click="deleteItem">Delete</UiButton>
  <UiToastViewport />
  <UiConfirmDialogHost />
</template>
```

`useToast()` provides `success(message, title?)`, `info(message, title?)`,
`warning(message, title?)`, and `danger(message, title?)`. Its generic
`show({ message?, title?, variant?, dismissible?, duration? })` returns an ID;
`remove(id)` removes a toast. Toasts last 4000 ms and wait while the pointer or
the focus is on them; `danger` ones stay until they are closed. `duration: 0`
keeps any toast.

`useConfirm().confirm(options)` returns `Promise<boolean>`. Options are
`title` (required), `message?`, `confirmText?`, `cancelText?`,
`variant?: 'default' | 'danger'`, `closeOnBackdrop?`, and `closeOnEsc?`.
Both close options default to `true`.

### Tabs

| Component | Props | Events, model, and slots |
| --- | --- | --- |
| `UiTabs` | `modelValue?`; `defaultValue?`; `variant`: `line` (default), `pills`; `size`: `sm`, `md` (default) | Use `v-model` for controlled tabs or `defaultValue` for internal state; emits `update:modelValue`. Default slot contains the tab components. |
| `UiTabsList` | None | Default slot contains `UiTabsTrigger` items. |
| `UiTabsTrigger` | `value` (required); `disabled=false` | Default slot is the visible tab label. Must be inside `UiTabs`. |
| `UiTabsContent` | `value` (required); `unmountOnHide=true` | Default slot is panel content. Must be inside `UiTabs`; use the same `value` as its trigger. |

```vue
<UiTabs default-value="overview" variant="pills">
  <UiTabsList>
    <UiTabsTrigger value="overview">Overview</UiTabsTrigger>
    <UiTabsTrigger value="settings">Settings</UiTabsTrigger>
  </UiTabsList>
  <UiTabsContent value="overview">Overview content</UiTabsContent>
  <UiTabsContent value="settings">Settings content</UiTabsContent>
</UiTabs>
```

### Dropdown

| Component | Props | Events, model, and slots |
| --- | --- | --- |
| `UiDropdown` | `modelValue?`; `defaultOpen=false` | Use `v-model` for controlled open state; emits `update:modelValue`. Default slot contains trigger and content. |
| `UiDropdownTrigger` | None | Default slot is rendered inside the trigger button. Do not nest another button or `UiButton` inside it. |
| `UiDropdownContent` | `align`: `start` (default), `end`; `side`: `top`, `bottom` (default), `left`, `right`; `offset=4` | Default slot contains menu items. Must be inside `UiDropdown`. |
| `UiDropdownItem` | `disabled=false`; `variant`: `default`, `danger` | Default slot is item content; emits `select` when activated, after the menu has closed. Must be inside `UiDropdown`. |
| `UiDropdownDivider` | None | Visual divider between menu items. |

```vue
<UiDropdown>
  <UiDropdownTrigger>Actions</UiDropdownTrigger>
  <UiDropdownContent>
    <UiDropdownItem @select="editItem">Edit</UiDropdownItem>
    <UiDropdownDivider />
    <UiDropdownItem variant="danger" @select="deleteItem">Delete</UiDropdownItem>
  </UiDropdownContent>
</UiDropdown>
```

`UiDropdownTrigger` renders a native button. Put its label and decorative icons
directly in the slot; do not nest `UiButton` or another button inside it.

### Tables

Prefer `UiDataTable` for feature-rich tables. `UiTable` is a simpler table
component for basic data display, with a slot for every cell. `UiBaseTable` is a
lower-level supporting component.

#### `UiDataTable`

Required props:

- `data: TData[]`, where `TData` is any object type, including a plain interface.
  Rows may be added and removed in place in a reactive array; to change the values
  of a row, replace its object.
- `columns: DataTableColumn<TData>[]`; `DataTableColumn<T>` is TanStack
  Table's `ColumnDef<T, unknown>`.

Optional props:

| Prop | Default | Description |
| --- | --- | --- |
| `rowKey` | `'id'` | Unique field name, or `(row) => string \| number`, that identifies a record; read once, when the table is created. Set it when records have no unique `id`: without a key, rows are identified by position and the selection can move to another record. |
| `loading` | `false` | Displays the loading state. |
| `selectable` | `false` | Enables row selection. |
| `searchPlaceholder` | `labels.search` | Search field placeholder and accessible name. |
| `pageSizeOptions` | `[10, 25, 50, 100]` | Page-size choices. |
| `initialPageSize` | `10` | Initial page size when pagination is uncontrolled. |
| `emptyTitle` | `'No data available'` | Empty state heading. |
| `emptyText` | `'There are no items to display in this table.'` | Empty state text. |
| `maxHeight` | — | CSS height after which the table scrolls inside itself. |
| `stickyHeader` | `true` | Keeps the header in view while the table scrolls inside `maxHeight`. |
| `selectPageOnly` | `true` | Selects only rows on the current page when using the header checkbox. |
| `manual` | `false` | Enables manual (server-side) pagination, filtering, and sorting behavior. |
| `rowCount` | — | Total rows available in manual mode. |
| `pageCount` | — | Total pages available in manual mode, when the number of rows is not known. |
| `search` | `''` | Controlled global-search value. |
| `sorting` | `[]` | Controlled TanStack sorting state. |
| `pagination` | — | Controlled pagination state `{ pageIndex, pageSize }`; `pageIndex` is zero-based. |
| `labels` | English | Texts to replace, a partial `DataTableLabels`. |

Emits `update:search`, `update:sorting`, `update:pagination`,
`update:selection` (selected row objects), `update:filter` (TanStack
`ColumnFiltersState`), and `refresh`. Selection only covers records in `data`:
when a selected record leaves it, it is deselected and `update:selection` is
emitted again. In `manual` mode this means that changing page clears the
selection. The table also emits `update:pagination` when `data` or `rowCount`
shrinks and the current page no longer exists. Neither happens while `loading`.
Use `actions` slot for toolbar actions;
it receives `{ refresh }`. Use `bulk-actions` for selected-row actions; it
receives `{ selectedCount, rows }`.

Column definitions use TanStack Table's `ColumnDef`. The package adds these
fields to `meta`:

- `filterable: true` adds a filter button to the header.
- `filterType`: `'text'` (default) looks for the text, or compares the value when
  the column holds numbers (`12`, `>12`, `<=12`); `'select'` offers
  `filterOptions: { label, value }[]` and matches the whole value. A `filterFn` on
  the column replaces both.
- `align: 'left' | 'center' | 'right'` applies to header and cells.
- `width: string` is a CSS width. TanStack's `size`, in pixels, is used without it.

Example:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiDataTable, type DataTableColumn } from '@vue-fulgor/ui'

interface User {
  id: number
  name: string
  role: 'Admin' | 'Editor'
}

const users = ref<User[]>([])
const columns: DataTableColumn<User>[] = [
  { accessorKey: 'name', header: 'Name' },
  {
    accessorKey: 'role',
    header: 'Role',
    meta: {
      filterable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Admin', value: 'Admin' },
        { label: 'Editor', value: 'Editor' },
      ],
    },
  },
]
</script>

<template>
  <UiDataTable
    :data="users"
    :columns="columns"
    selectable
    @update:selection="selectedUsers => console.log(selectedUsers)"
  />
</template>
```

For server-side behavior, set `manual`, control `search`, `sorting`, and
`pagination`, and handle their `update:*` events to fetch data. Pass `rowCount`
or `pageCount` from the backend. `refresh` is emitted when a consumer invokes
the `refresh` function supplied to the `actions` slot.

#### `UiTable`

Props: `columns: UiTableColumn[]` and `rows: TRow[]`, any object type
(required); `rowKey='id'`; `loading=false`; `selectable=false`;
`emptyTitle='No data available'`; `emptyText='There are no items to display in
this table.'`; `maxHeight?`; `selectAllLabel?`; `selectRowLabel?: (row: number) =>
string`.

`UiTableColumn` is `{ key: string; label: string; sortable?: boolean;
align?: 'left' | 'center' | 'right'; width?: string }`. Supports
`v-model:selectedRows` with an array of selected row keys. Named slots are
`header-${column.key}` (receives `{ column }`), `cell-${column.key}` (receives
`{ row, value, column }`), and `empty` for a custom empty state.

#### `UiBaseTable`

Low-level renderer used by `UiDataTable`. Props: `table` (TanStack table
instance, required); `loading=false`; `selectable=false`;
`emptyTitle='No data available'`;
`emptyText='There are no items to display in this table.'`;
`maxHeight?`; `stickyHeader=true`; `selectPageOnly=true`; `labels?`. Prefer `UiDataTable` unless the
application is deliberately composing its own table controls.

## Icon names

`IconName` is the union of the names supported by `UiIcon` and `UiButton`:

`house`, `users`, `settings`, `package`, `blocks`, `check`, `chevronDown`,
`x`, `search`, `moon`, `sun`, `circleAlert`, `triangleAlert`, `form`,
`scaling`, `minimize`, `circleCheck`, `circleX`, `minus`, `arrowDown`,
`arrowUp`, `arrowUpDown`, `tableProperties`, `chevronLeft`, `chevronsLeft`,
`chevronRight`, `chevronsRight`, `logIn`, `logOut`, `gear`, `userGear`,
`listFilter`, `bookUser`, `mousePointer`, `tag`, `forms`, `toggleLeft`,
`bell`, `plus`, `download`, `layoutTemplate`, `menu`, `trash`, `pencil`,
`panelLeft`, `copy`, `dotsVertical`, `fileText`, `table`, `presentation`, `monitor`,
`userCircle`, `layers`, `dollar`, `at`, `info`, `userPlus`, `mail`,
`moreVertical`, `moreHorizontal`, `server`, `activity`, `cpu`, `filter`.

## Exported types

- `IconName`, `IconProps`
- `UiTableColumn`
- `DataTableColumn`, `DataTableColumnMeta`, `DataTableRowKey`
- `DataTableLabels`, `SelectLabels`, `ModalLabels`
- `ToastOptions`, `ToastVariant`, `ConfirmOptions`
- `UseOverlayOptions`, `OverlayCloseReason`
- TanStack types: `ColumnDef`, `PaginationState`, `SortingState`,
  `ColumnFiltersState`
- `TabsVariant`, `TabsSize`
- `DropdownAlign`, `DropdownSide`, `DropdownItemVariant`

`getIconFromName` is also exported. `useDataTable` is exported as a lower-level
alternative to `UiDataTable`. Its options accept Vue refs for `data` and
`columns`, plus optional `total`, `serverSide`, `rowIdKey`, `initialPageSize`,
`initialSearch`, `initialSorting`, `initialColumnVisibility`, and
`enableRowSelection`. Prefer `UiDataTable` for standard page tables; use the
composable only when an application needs direct access to the TanStack table
instance.

`useOverlay(options)` gives a custom panel the behavior of the package's own
overlays: stacking order, Escape and outside presses for the top one only, scroll
lock, focus trap and return. Options are `open`, `container` (template ref) and
`onClose(reason)` (required), `modal?`, `trapFocus?`, `closeOnEscape?`,
`closeOnOutside?`, `trigger?`, and `initialFocus?`. It returns `zIndex`, to bind to the
panel, and `wasTopOnPress()`, for overlays that handle presses on their own backdrop.
