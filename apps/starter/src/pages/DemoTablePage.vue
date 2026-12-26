<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  UiDataTable,
  UiInput,
  UiSelect,
  UiBadge,
  type DataTableColumn,
} from '@vue-fulgor/ui'

interface User {
  id: number
  name: string
  email: string
  role: 'Admin' | 'Editor' | 'Viewer'
  status: 'active' | 'invited' | 'suspended'
}

const roleOptions = [
  { label: 'All roles', value: 'all' },
  { label: 'Admin', value: 'Admin' },
  { label: 'Editor', value: 'Editor' },
  { label: 'Viewer', value: 'Viewer' },
]

const users = ref<User[]>([
  { id: 1, name: 'Giulia Rossi', email: 'giulia@example.com', role: 'Admin', status: 'active' },
  { id: 2, name: 'Marco Bianchi', email: 'marco@example.com', role: 'Editor', status: 'invited' },
  { id: 3, name: 'Sara Conti', email: 'sara@example.com', role: 'Viewer', status: 'active' },
  { id: 4, name: 'Luca Verdi', email: 'luca@example.com', role: 'Editor', status: 'suspended' },
  { id: 5, name: 'Anna Neri', email: 'anna@example.com', role: 'Viewer', status: 'active' },
  { id: 6, name: 'Paolo Gialli', email: 'paolo@example.com', role: 'Admin', status: 'active' },
])

const search = ref('')
const roleFilter = ref<'all' | User['role']>('all')

const filteredUsers = computed(() =>
  users.value.filter((user) => {
    const matchesSearch =
      !search.value ||
      [user.name, user.email, user.role]
        .join(' ')
        .toLowerCase()
        .includes(search.value.toLowerCase())

    const matchesRole =
      roleFilter.value === 'all' || user.role === roleFilter.value

    return matchesSearch && matchesRole
  }),
)

const columns: DataTableColumn<User>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'email',
    header: 'Email',
    meta: { filterable: true },
  },
  {
    accessorKey: 'role',
    header: 'Role',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    meta: {
      filterable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Active', value: 'active' },
        { label: 'Invited', value: 'invited' },
        { label: 'Suspended', value: 'suspended' },
      ],
    },
    cell: ({ row }) =>
      row.original.status === 'active'
        ? 'Active'
        : row.original.status === 'invited'
          ? 'Invited'
          : 'Suspended',
  },
]

</script>

<template>
  <section class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4 ">
      <div>
        <h1 class="ui-title">User management</h1>
        <p class="ui-subtitle">
          A <strong>DataTable</strong> example with search, filtering, selection, and pagination.
        </p>
      </div>

    </header>

    <div class="flex flex-wrap items-center gap-3">
      <UiInput
        v-model="search"
        placeholder="Search by name, email, or role"
        class="w-full sm:w-72"
      />

      <UiSelect v-model="roleFilter" :options="roleOptions" />

      <UiBadge>{{ filteredUsers.length }} users</UiBadge>
    </div>

    <UiDataTable
      :data="filteredUsers"
      :columns="columns"
      selectable
      search-placeholder="Search users"
      :page-size-options="[5, 10, 25]"
      :initial-page-size="5"
      empty-title="No users found"
      empty-text="Try adjusting the filters."
      sticky-header
    />
  </section>
</template>