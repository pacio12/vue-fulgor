<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  UiAlert, UiBadge, UiButton, UiCard, UiCheckbox, UiIcon, UiInput, UiMessageDialog, UiModal,
  UiRadio, UiSelect, UiSwitch, UiTable, UiTextArea,
  UiTabs, UiTabsList, UiTabsTrigger, UiTabsContent,
  UiDropdown, UiDropdownTrigger, UiDropdownContent, UiDropdownItem, UiDropdownDivider,
  useToast, useConfirm,
} from '@vue-fulgor/ui'
import uiPackage from '../../../../packages/ui/package.json'
import {
  alertExamples,
  badgeVariants,
  billingOptions,
  buttonVariants,
  cityOptions,
  departmentOptions,
  invoiceColumns,
  invoices,
  searchDepartments,
  tabs,
} from './components.data'

const toast = useToast()
const confirm = useConfirm()

const saving = ref(false)
function save() {
  saving.value = true
  setTimeout(() => (saving.value = false), 2000)
}

const fields = reactive({
  name: '',
  password: '',
  search: '',
  email: 'john@example.com',
  amount: 120,
  notes: '',
  department: null as string | null,
  cities: ['milano', 'berlin'],
  remote: null as string | null,
})

const remoteOptions = ref<typeof departmentOptions>([])
const remoteLoading = ref(false)
let lastSearch = 0

async function onRemoteSearch(query: string) {
  const search = ++lastSearch
  remoteLoading.value = true
  const results = await searchDepartments(query)
  // A slower answer to an older search must not replace the newer one.
  if (search !== lastSearch) return
  remoteOptions.value = results
  remoteLoading.value = false
}

// The select only asks when the user types: these are the options shown before.
onRemoteSearch('')

const choices = reactive({ email: true, twoFactor: false, terms: true, newsletter: false, billing: 'monthly' })

const selectedInvoices = ref<(string | number)[]>(['INV-032'])

const modalOpen = ref(false)
const messageOpen = ref(false)

function saveModal() {
  modalOpen.value = false
  toast.success('Item saved')
}

async function deleteItem() {
  const accepted = await confirm.confirm({
    title: 'Delete item?',
    message: 'This action cannot be undone.',
    confirmText: 'Delete',
    variant: 'danger',
  })
  if (accepted) toast.success('Item deleted')
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="ui-title">UI Components</h1>
        <p class="ui-subtitle">Everything in <code class="font-vf-mono">@vue-fulgor/ui</code>, in its main states.</p>
      </div>
      <UiBadge variant="primary">v{{ uiPackage.version }}</UiBadge>
    </header>

    <div class="grid items-start gap-5 xl:grid-cols-2">
      <UiCard title="Buttons" :title-icon="{ name: 'mousePointer' }">
        <div class="space-y-5">
          <section>
            <h3 class="demo-label">Variants</h3>
            <div class="flex flex-wrap gap-2">
              <UiButton v-for="variant in buttonVariants" :key="variant" :variant="variant">
                {{ capitalize(variant) }}
              </UiButton>
            </div>
          </section>
          <section>
            <h3 class="demo-label">Sizes</h3>
            <div class="flex flex-wrap items-center gap-2">
              <UiButton size="sm">Small</UiButton>
              <UiButton>Medium</UiButton>
              <UiButton size="lg">Large</UiButton>
            </div>
          </section>
          <section>
            <h3 class="demo-label">Icons and states</h3>
            <div class="flex flex-wrap gap-2">
              <UiButton icon="plus">With icon</UiButton>
              <UiButton variant="secondary" icon="settings" aria-label="Settings" />
              <UiButton :loading="saving" @click="save">{{ saving ? 'Saving…' : 'Save' }}</UiButton>
              <UiButton disabled>Disabled</UiButton>
            </div>
          </section>
        </div>
      </UiCard>

      <UiCard title="Feedback" :title-icon="{ name: 'bell' }">
        <div class="space-y-5">
          <section>
            <h3 class="demo-label">Badges</h3>
            <div class="flex flex-wrap gap-2">
              <UiBadge v-for="variant in badgeVariants" :key="variant" :variant="variant">
                {{ capitalize(variant) }}
              </UiBadge>
            </div>
          </section>
          <section>
            <h3 class="demo-label">Toasts</h3>
            <div class="flex flex-wrap gap-2">
              <UiButton variant="secondary" @click="toast.success('Profile saved')">Success</UiButton>
              <UiButton variant="secondary" @click="toast.info('Your export is being prepared', 'Export')">
                Info
              </UiButton>
              <UiButton variant="secondary" @click="toast.warning('Disk space is running low')">Warning</UiButton>
              <UiButton variant="secondary" @click="toast.danger('The server does not answer', 'Not saved')">
                Danger
              </UiButton>
            </div>
          </section>
          <section>
            <h3 class="demo-label">Dialogs</h3>
            <div class="flex flex-wrap gap-2">
              <UiButton variant="secondary" @click="modalOpen = true">Modal</UiButton>
              <UiButton variant="secondary" @click="messageOpen = true">Message</UiButton>
              <UiButton variant="danger" icon="trash" @click="deleteItem">Confirmation</UiButton>
            </div>
          </section>
        </div>
      </UiCard>

      <UiCard title="Fields" :title-icon="{ name: 'forms' }">
        <div class="grid gap-4 sm:grid-cols-2">
          <UiInput v-model="fields.name" label="Full name" placeholder="John Doe" hint="As on your ID" />
          <UiInput v-model="fields.password" label="Password" type="password" autocomplete="new-password" />
          <UiInput v-model="fields.search" label="With an icon" type="search" placeholder="Search…">
            <template #prefix><UiIcon name="search" :size="16" /></template>
          </UiInput>
          <UiInput v-model="fields.amount" label="With a unit" type="number" min="0">
            <template #append>EUR</template>
          </UiInput>
          <UiInput v-model="fields.email" label="With an error" type="email" error="This email is already in use" />
          <UiInput label="Disabled" model-value="Read by everyone" disabled />
          <UiTextArea
            v-model="fields.notes"
            class="sm:col-span-2"
            label="Text area"
            :rows="3"
            :max-length="200"
            show-counter
          />
        </div>
      </UiCard>

      <UiCard title="Select" :title-icon="{ name: 'listFilter' }">
        <div class="space-y-4">
          <UiSelect
            v-model="fields.department"
            label="Searchable"
            :options="departmentOptions"
            searchable
            placeholder="Select a department"
          />
          <UiSelect v-model="fields.cities" label="Multiple, with groups" :options="cityOptions" multiple />
          <UiSelect
            v-model="fields.remote"
            label="Remote search"
            hint="The options come from a simulated server."
            :options="remoteOptions"
            :loading="remoteLoading"
            searchable
            remote
            placeholder="Search a department"
            @search:query="onRemoteSearch"
          />
        </div>
      </UiCard>

      <UiCard title="Choices" :title-icon="{ name: 'toggleLeft' }">
        <div class="grid gap-6 sm:grid-cols-2">
          <section class="space-y-3.5">
            <h3 class="demo-label">Switch</h3>
            <UiSwitch v-model="choices.email" label="Email notifications" hint="Receive updates by email" />
            <UiSwitch v-model="choices.twoFactor" label="Two-factor authentication" />
            <UiSwitch label="Disabled" disabled />
          </section>
          <section class="space-y-3.5">
            <h3 class="demo-label">Checkbox</h3>
            <UiCheckbox v-model="choices.terms" label="Accept the terms" hint="Required to continue" />
            <UiCheckbox v-model="choices.newsletter" label="Subscribe to the newsletter" />
            <UiCheckbox label="Partly selected" indeterminate />
          </section>
          <section class="space-y-3.5" role="radiogroup" aria-labelledby="billing-title">
            <h3 id="billing-title" class="demo-label">Radio</h3>
            <UiRadio
              v-for="option in billingOptions"
              :key="option.value"
              v-model="choices.billing"
              name="billing"
              v-bind="option"
            />
          </section>
        </div>
      </UiCard>

      <UiCard title="Alerts" :title-icon="{ name: 'circleAlert' }">
        <div class="space-y-3">
          <UiAlert v-for="alert in alertExamples" :key="alert.variant" :variant="alert.variant" :title="alert.title">
            {{ alert.text }}
          </UiAlert>
        </div>
      </UiCard>

      <UiCard title="Tabs and menus" :title-icon="{ name: 'menu' }">
        <div class="space-y-6">
          <section v-for="variant in (['line', 'pills'] as const)" :key="variant">
            <h3 class="demo-label">{{ capitalize(variant) }} tabs</h3>
            <UiTabs default-value="overview" :variant="variant">
              <UiTabsList>
                <UiTabsTrigger v-for="tab in tabs" :key="tab.value" :value="tab.value">{{ tab.label }}</UiTabsTrigger>
                <UiTabsTrigger value="billing" disabled>Billing</UiTabsTrigger>
              </UiTabsList>
              <UiTabsContent v-for="tab in tabs" :key="tab.value" :value="tab.value">
                <p class="pt-3 text-vf-md text-vf-text-muted">{{ tab.text }}</p>
              </UiTabsContent>
            </UiTabs>
          </section>
          <section>
            <h3 class="demo-label">Dropdown</h3>
            <UiDropdown>
              <UiDropdownTrigger class="menu-button">
                Actions <UiIcon name="chevronDown" :size="16" />
              </UiDropdownTrigger>
              <UiDropdownContent>
                <UiDropdownItem @select="toast.info('Edit selected')">
                  <UiIcon name="pencil" :size="16" /> Edit
                </UiDropdownItem>
                <UiDropdownItem @select="toast.info('Duplicate selected')">
                  <UiIcon name="copy" :size="16" /> Duplicate
                </UiDropdownItem>
                <UiDropdownItem disabled><UiIcon name="download" :size="16" /> Export</UiDropdownItem>
                <UiDropdownDivider />
                <UiDropdownItem variant="danger" @select="deleteItem">
                  <UiIcon name="trash" :size="16" /> Delete
                </UiDropdownItem>
              </UiDropdownContent>
            </UiDropdown>
          </section>
        </div>
      </UiCard>

      <UiCard title="Simple table" subtitle="For the full one, see the Tables page" :title-icon="{ name: 'table' }">
        <UiTable v-model:selected-rows="selectedInvoices" :columns="invoiceColumns" :rows="invoices" selectable />
      </UiCard>
    </div>

    <UiModal
      v-model="modalOpen"
      title="New item"
      description="The button next to the close one makes it full screen."
      resizable
      initial-focus="#new-item-title"
    >
      <form id="new-item" class="space-y-4" @submit.prevent="saveModal">
        <UiInput id="new-item-title" label="Title" placeholder="Name of the item" />
        <UiTextArea label="Description" :rows="3" />
      </form>
      <template #footer>
        <UiButton variant="secondary" @click="modalOpen = false">Cancel</UiButton>
        <UiButton type="submit" form="new-item">Save</UiButton>
      </template>
    </UiModal>
    <UiMessageDialog
      v-model="messageOpen"
      variant="success"
      title="Import completed"
      message="124 contacts have been added."
    />
  </div>
</template>
