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

Add the plugin to `vite.config.ts`, or the utility classes are not generated:

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
})
```

Import the Tailwind entry point in the application stylesheet:

```css
@import "tailwindcss";
@import "@vue-fulgor/ui/tailwind.css";
```

Import the component styles once, from the application entry point and before the
stylesheet above, so that utility classes can override them:

```ts
import '@vue-fulgor/ui/style.css'
import './style.css'
```

The Tailwind entry point scans the package components for utility classes and
loads VueFulgor's design tokens.
Components and types are imported from `@vue-fulgor/ui`.

### Components

[AGENTS.md](https://github.com/pacio12/vue-fulgor/blob/main/AGENTS.md) is the reference of
every component, with its props, events and slots, and of the composables. It is also in the
package, at `node_modules/@vue-fulgor/ui/AGENTS.md`: mention that path in the instructions of
your AI assistant, such as your own `AGENTS.md` or `CLAUDE.md`, to have it use the library
correctly.

For a sidebar, a top bar and breadcrumbs around your pages, add
[`@vue-fulgor/admin-core`](https://github.com/pacio12/vue-fulgor/tree/main/packages/admin-core#readme).

### Theme and fonts

[THEMING.md](./THEMING.md) explains how to change colors, corners, sizes and fonts with one
CSS file, and how to load Geist, the font the components are designed with.

### Remote `UiSelect`

In remote mode, the consumer owns the request and replaces `options` with the
results. The component debounces input according to `debounce`, emits
`search:query`, and does not apply local filtering to the returned options:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiSelect } from '@vue-fulgor/ui'

interface Department {
  label: string
  value: string
}

const department = ref<string | null>(null)
const departments = ref<Department[]>([])
const loading = ref(false)
const error = ref('')

async function searchDepartments(query: string) {
  loading.value = true
  error.value = ''

  try {
    departments.value = await fetchDepartments(query)
  } catch {
    error.value = 'Could not load departments.'
    departments.value = []
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiSelect
    v-model="department"
    label="Department"
    :options="departments"
    :loading="loading"
    :error="error"
    searchable
    remote
    @search:query="searchDepartments"
  />
</template>
```

`fetchDepartments` represents the consumer's API client and should return
options in the documented `{ label, value }` shape. Give each Select a visible
label or another accessible name; the component associates its `label` with
the trigger and exposes hint/error text to assistive technology.
