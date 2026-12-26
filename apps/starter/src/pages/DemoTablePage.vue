<script setup lang="ts">
import { h, ref } from 'vue'
import { UiBadge, UiButton, UiDataTable, useConfirm, useToast, type DataTableColumn } from '@vue-fulgor/ui'
import { roleOptions, users as sampleUsers, userStatuses, type User } from './users.data'

const confirm = useConfirm()
const toast = useToast()
const users = ref([...sampleUsers])

const columns: DataTableColumn<User>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email', meta: { filterable: true } },
  {
    accessorKey: 'role',
    header: 'Role',
    meta: { filterable: true, filterType: 'select', filterOptions: roleOptions },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    meta: {
      filterable: true,
      filterType: 'select',
      filterOptions: Object.entries(userStatuses).map(([value, { label }]) => ({ label, value })),
    },
    cell: ({ row }) => {
      const { label, variant } = userStatuses[row.original.status]
      return h(UiBadge, { variant }, { default: () => label })
    },
  },
]

async function remove(selected: User[]) {
  const count = selected.length === 1 ? '1 user' : `${selected.length} users`
  const accepted = await confirm.confirm({
    title: `Remove ${count}?`,
    message: 'They come back when you open the page again.',
    variant: 'danger',
    confirmText: 'Remove',
  })
  if (!accepted) return

  users.value = users.value.filter((user) => !selected.some(({ id }) => id === user.id))
  toast.success(`${count} removed`)
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <h1 class="ui-title">User management</h1>
      <p class="ui-subtitle">
        <code class="font-vf-mono">UiDataTable</code> with search, column filters, sorting, selection, and pagination.
      </p>
    </header>

    <UiDataTable
      :data="users"
      :columns="columns"
      selectable
      search-placeholder="Search users"
      :page-size-options="[5, 10, 25]"
      :initial-page-size="5"
      empty-title="No users found"
      empty-text="Try another search or change the filters."
    >
      <template #bulk-actions="{ rows }">
        <UiButton variant="secondary" icon="trash" @click="remove(rows)">Remove</UiButton>
      </template>
    </UiDataTable>
  </div>
</template>
