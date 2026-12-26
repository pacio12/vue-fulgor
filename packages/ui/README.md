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
loads VueFulgor's design tokens. Configure Tailwind CSS 4 in the consuming app.
Components and types are imported from `@vue-fulgor/ui`.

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
