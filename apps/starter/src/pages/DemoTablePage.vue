<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  UiDataTable,
  UiButton,
  UiInput,
  UiSelect,
  UiBadge,
  type UiTableColumn,
} from '@vue-fulgor/ui'

interface User {
  id: number
  name: string
  email: string
  role: 'Admin' | 'Editor' | 'Viewer'
  status: 'active' | 'invited' | 'suspended'
}

const roleOptions = [
  { label: 'Tutti i ruoli', value: 'all' },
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

const columns: UiTableColumn<User>[] = [
  {
    accessorKey: 'name',
    header: 'Nome',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'role',
    header: 'Ruolo',
  },
  {
    accessorKey: 'status',
    header: 'Stato',
    cell: ({ row }: { row: { original: User } }) =>
      row.original.status === 'active'
        ? 'Attivo'
        : row.original.status === 'invited'
          ? 'Invitato'
          : 'Sospeso',
  },
]

function addUser() {
  const id = Math.max(0, ...users.value.map((user) => user.id)) + 1
  const roles: User['role'][] = ['Admin', 'Editor', 'Viewer']

  users.value.push({
    id,
    name: `Utente ${id}`,
    email: `utente${id}@example.com`,
    role: roles[id % roles.length],
    status: 'invited',
  })
}
</script>

<template>
  <section class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold">Gestione utenti</h1>
        <p class="text-sm text-muted-foreground">
          Esempio di DataTable con ricerca, filtro, selezione e paginazione.
        </p>
      </div>

      <UiButton @click="addUser">Nuovo utente</UiButton>
    </header>

    <div class="flex flex-wrap items-center gap-3">
      <UiInput
        v-model="search"
        placeholder="Cerca per nome, email o ruolo"
        class="w-full sm:w-72"
      />

      <UiSelect v-model="roleFilter">
        <option value="all">Tutti i ruoli</option>
        <option v-for="role in roles" :key="role" :value="role">
          {{ role }}
        </option>
      </UiSelect>

      <UiBadge>{{ filteredUsers.length }} utenti</UiBadge>
    </div>

    <UiDataTable
      :data="filteredUsers"
      :columns="columns"
      selectable
      search-placeholder="Cerca utenti"
      :page-size-options="[5, 10, 25]"
      :initial-page-size="5"
      empty-title="Nessun utente"
      empty-text="Modifica i filtri oppure aggiungi un nuovo utente."
      sticky-header
    />
  </section>
</template>