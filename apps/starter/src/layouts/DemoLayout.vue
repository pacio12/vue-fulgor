<script setup lang="ts">
import { useRouter } from 'vue-router'
import { AdminLayout } from '@vue-fulgor/admin-core'
import {
  UiBadge,
  UiDropdown,
  UiDropdownContent,
  UiDropdownDivider,
  UiDropdownItem,
  UiDropdownTrigger,
  UiIcon,
  useToast,
} from '@vue-fulgor/ui'

const router = useRouter()
const toast = useToast()
</script>

<template>
  <AdminLayout>
    <template #topbar-actions>
      <UiBadge>Demo data</UiBadge>
    </template>

    <template #sidebar-footer="{ collapsed }">
      <div class="p-3">
        <UiDropdown class="w-full">
          <UiDropdownTrigger
            class="min-h-12 w-full gap-2.5 px-2 text-vf-md font-medium"
            :aria-label="collapsed ? 'Demo user' : undefined"
          >
            <span
              class="grid size-8 shrink-0 place-items-center rounded-vf-full bg-vf-sidebar-active-bg text-vf-xs font-semibold text-vf-sidebar-active-text"
              aria-hidden="true"
            >DU</span>
            <template v-if="!collapsed">
              <span class="flex-1 text-left">Demo user</span>
              <UiIcon name="chevronDown" :size="16" />
            </template>
          </UiDropdownTrigger>
          <UiDropdownContent side="top">
            <UiDropdownItem @select="router.push('/settings/profile')">
              <UiIcon name="userCircle" :size="16" /> Profile
            </UiDropdownItem>
            <UiDropdownItem @select="router.push('/settings/notifications')">
              <UiIcon name="bell" :size="16" /> Notifications
            </UiDropdownItem>
            <UiDropdownDivider />
            <UiDropdownItem @select="toast.info('There is no account in this demo.', 'Sign out')">
              <UiIcon name="logOut" :size="16" /> Sign out
            </UiDropdownItem>
          </UiDropdownContent>
        </UiDropdown>
      </div>
    </template>
  </AdminLayout>
</template>
