<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import {
  UiAlert, UiBadge, UiButton, UiCard, UiCheckbox, UiIcon,
  UiInput, UiModal, UiRadio, UiSelect, UiSwitch, UiTextArea,
  UiTabs, UiTabsList, UiTabsTrigger, UiTabsContent,
  UiDropdown, UiDropdownTrigger, UiDropdownContent, UiDropdownItem, UiDropdownDivider,
  useToast, useConfirm,
} from '@vue-fulgor/ui'
import uiPackage from '../../../../packages/ui/package.json'

const toast = useToast()
const confirm = useConfirm()
const uiVersion = uiPackage.version

// Buttons
const loadingBtn = ref(false)
function simulateLoading() {
  loadingBtn.value = true
  setTimeout(() => (loadingBtn.value = false), 2000)
}

// Inputs
const textValue = ref('')
const passwordValue = ref('')
const searchValue = ref('')
const emailValue = ref('john@example.com')
const textareaValue = ref('')
const selectValue = ref<number | null>(null)
const selectOptions = [
  { label: 'Design', value: 1 },
  { label: 'Engineering', value: 2 },
  { label: 'Marketing', value: 3 },
  { label: 'Product', value: 4 },
]

const remoteDepartmentCatalog = [
  { label: 'Design', value: 'design' },
  { label: 'Engineering', value: 'engineering' },
  { label: 'Marketing', value: 'marketing' },
  { label: 'Product', value: 'product' },
]
const remoteDepartmentOptions = ref<typeof remoteDepartmentCatalog>([])
const remoteDepartment = ref<string | null>(null)
const remoteDepartmentLoading = ref(false)
let remoteSearchTimer: ReturnType<typeof setTimeout> | null = null
let remoteSearchSequence = 0

function searchDepartments(query: string) {
  if (remoteSearchTimer) clearTimeout(remoteSearchTimer)
  const sequence = ++remoteSearchSequence
  remoteDepartmentLoading.value = true
  remoteSearchTimer = setTimeout(() => {
    if (sequence !== remoteSearchSequence) return
    const normalizedQuery = query.trim().toLowerCase()
    remoteDepartmentOptions.value = remoteDepartmentCatalog.filter((option) =>
      option.label.toLowerCase().includes(normalizedQuery),
    )
    remoteDepartmentLoading.value = false
    remoteSearchTimer = null
  }, 250)
}

onBeforeUnmount(() => {
  if (remoteSearchTimer) clearTimeout(remoteSearchTimer)
})

// Toggles
const switchA = ref(true)
const switchB = ref(false)
const switchC = ref(false)
const checkA = ref(true)
const checkB = ref(false)
const checkC = ref(false)
const radioValue = ref('monthly')

// Modal
const modalOpen = ref(false)
const resizableModalOpen = ref(false)

// Confirm
async function handleConfirm() {
  const ok = await confirm.confirm({
    title: 'Delete item',
    message: 'This action cannot be undone. Are you sure you want to delete this item?',
    confirmText: 'Delete',
    cancelText: 'Cancel',
    variant: 'danger',
  })
  if (ok) toast.success('Item deleted successfully')
  else toast.info('Action cancelled')
}

// Dropdown
function onDropdownAction(label: string) {
  toast.info(`Clicked: ${label}`)
}
</script>

<template>
  <div class="comp-page">

    <!-- Header -->
    <div class="ui-header">
      <div>
        <h1 class="ui-title">UI Components</h1>
        <p class="ui-subtitle">Reference showcase for the <code>@vue-fulgor/ui</code> component library</p>
      </div>
      <div class="comp-header-badges">
        <UiBadge variant="primary">v{{ uiVersion }}</UiBadge>
        <UiBadge variant="neutral">Vue 3</UiBadge>
        <UiBadge variant="neutral">TypeScript</UiBadge>
      </div>
    </div>

    <div class="comp-grid">

      <!-- ── BUTTONS ─────────────────────────────────── -->
      <UiCard class="comp-card">
        <template #header>
          <div class="comp-card-header">
            <UiIcon name="mousePointer" :size="16" />
            Buttons
          </div>
        </template>

        <div class="comp-section">
          <p class="comp-label">Variants</p>
          <div class="comp-row comp-row--wrap">
            <UiButton variant="primary">Primary</UiButton>
            <UiButton variant="secondary">Secondary</UiButton>
            <UiButton variant="ghost">Ghost</UiButton>
            <UiButton variant="success">Success</UiButton>
            <UiButton variant="warning">Warning</UiButton>
            <UiButton variant="info">Info</UiButton>
            <UiButton variant="danger">Danger</UiButton>
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">Sizes</p>
          <div class="comp-row comp-row--align-end">
            <UiButton variant="primary" size="sm">Small</UiButton>
            <UiButton variant="primary" size="md">Medium</UiButton>
            <UiButton variant="primary" size="lg">Large</UiButton>
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">States &amp; icons</p>
          <div class="comp-row comp-row--wrap">
            <UiButton variant="primary" icon="plus">With icon</UiButton>
            <UiButton variant="secondary" icon="download">Export</UiButton>
            <UiButton variant="primary" :loading="loadingBtn" @click="simulateLoading">
              {{ loadingBtn ? 'Loading…' : 'Simulate load' }}
            </UiButton>
            <UiButton variant="primary" :disabled="true">Disabled</UiButton>
          </div>
        </div>
      </UiCard>

      <!-- ── BADGES ──────────────────────────────────── -->
      <UiCard class="comp-card">
        <template #header>
          <div class="comp-card-header">
            <UiIcon name="tag" :size="16" />
            Badges
          </div>
        </template>

        <div class="comp-section">
          <p class="comp-label">Variants</p>
          <div class="comp-row comp-row--wrap">
            <UiBadge variant="primary">Primary</UiBadge>
            <UiBadge variant="success">Success</UiBadge>
            <UiBadge variant="warning">Warning</UiBadge>
            <UiBadge variant="danger">Danger</UiBadge>
            <UiBadge variant="info">Info</UiBadge>
            <UiBadge variant="neutral">Neutral</UiBadge>
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">In context</p>
          <div class="comp-inline-list">
            <div class="comp-inline-row">
              <span class="comp-inline-text">John Doe</span>
              <UiBadge variant="success">Active</UiBadge>
            </div>
            <div class="comp-inline-row">
              <span class="comp-inline-text">Jane Smith</span>
              <UiBadge variant="warning">Invited</UiBadge>
            </div>
            <div class="comp-inline-row">
              <span class="comp-inline-text">Bob Wilson</span>
              <UiBadge variant="danger">Suspended</UiBadge>
            </div>
            <div class="comp-inline-row">
              <span class="comp-inline-text">Alice Brown</span>
              <UiBadge variant="neutral">Inactive</UiBadge>
            </div>
          </div>
        </div>
      </UiCard>

      <!-- ── ALERTS ──────────────────────────────────── -->
      <UiCard class="comp-card">
        <template #header>
          <div class="comp-card-header">
            <UiIcon name="circleAlert" :size="16" />
            Alerts
          </div>
        </template>

        <div class="comp-section comp-section--gap">
          <UiAlert variant="info" title="Information">
            Your session will expire in 30 minutes. Save your work.
          </UiAlert>
          <UiAlert variant="success" title="Changes saved">
            Your profile has been updated successfully.
          </UiAlert>
          <UiAlert variant="warning" title="Attention required">
            Your storage is 90% full. Consider upgrading your plan.
          </UiAlert>
          <UiAlert variant="danger" title="Error">
            Failed to process your request. Please try again later.
          </UiAlert>
        </div>
      </UiCard>

      <!-- ── FORM INPUTS ─────────────────────────────── -->
      <UiCard class="comp-card">
        <template #header>
          <div class="comp-card-header">
            <UiIcon name="forms" :size="16" />
            Form inputs
          </div>
        </template>

        <div class="comp-section comp-section--gap">
          <div class="comp-form-cols">
            <UiInput v-model="textValue" label="Full name" placeholder="John Doe" hint="As it appears on your ID" />
            <UiInput v-model="passwordValue" label="Password" type="password" placeholder="••••••••" />
          </div>
          <div class="comp-form-cols">
            <UiInput v-model="searchValue" label="Search" placeholder="Search…">
              <template #prefix>
                <UiIcon name="search" :size="16" />
              </template>
            </UiInput>
            <UiInput label="Email" v-model="emailValue" type="email" error="This email is already in use" />
          </div>
          <UiSelect v-model="selectValue" label="Department" :options="selectOptions" :searchable="true"
            placeholder="Select a department…" />
          <UiSelect
            v-model="remoteDepartment"
            label="Remote department search"
            :options="remoteDepartmentOptions"
            :loading="remoteDepartmentLoading"
            :debounce="250"
            searchable
            remote
            placeholder="Search departments…"
            @search:query="searchDepartments"
          />
          <UiTextArea v-model="textareaValue" label="Notes" placeholder="Write something…" hint="Max 500 characters"
            :rows="3" />
        </div>
      </UiCard>

      <!-- ── TOGGLES ─────────────────────────────────── -->
      <UiCard class="comp-card">
        <template #header>
          <div class="comp-card-header">
            <UiIcon name="toggleLeft" :size="16" />
            Toggles
          </div>
        </template>

        <div class="comp-section">
          <p class="comp-label">Switch</p>
          <div class="comp-toggle-list">
            <UiSwitch v-model="switchA" label="Email notifications" hint="Receive updates via email" />
            <UiSwitch v-model="switchB" label="Two-factor authentication" hint="Adds an extra layer of security" />
            <UiSwitch v-model="switchC" label="Public profile" hint="Make your profile visible to everyone" />
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">Checkbox</p>
          <div class="comp-toggle-list">
            <UiCheckbox v-model="checkA" label="Accept terms and conditions" hint="Required to continue" />
            <UiCheckbox v-model="checkB" label="Subscribe to newsletter" hint="We send updates once a week" />
            <UiCheckbox v-model="checkC" label="Remember this device" />
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">Radio</p>
          <div class="comp-toggle-list">
            <UiRadio v-model="radioValue" name="billing" value="monthly" label="Monthly" hint="Billed every month" />
            <UiRadio v-model="radioValue" name="billing" value="yearly" label="Yearly" hint="Save 20% vs monthly" />
            <UiRadio v-model="radioValue" name="billing" value="lifetime" label="Lifetime" hint="One-time payment" />
          </div>
        </div>
      </UiCard>

      <!-- ── FEEDBACK ────────────────────────────────── -->
      <UiCard class="comp-card">
        <template #header>
          <div class="comp-card-header">
            <UiIcon name="bell" :size="16" />
            Feedback
          </div>
        </template>

        <div class="comp-section">
          <p class="comp-label">Toasts</p>
          <div class="comp-row comp-row--wrap">
            <UiButton variant="success" size="sm" @click="toast.success('Profile saved successfully', 'Success')">
              Success
            </UiButton>
            <UiButton variant="info" size="sm" @click="toast.info('Your export is being prepared', 'Info')">
              Info
            </UiButton>
            <UiButton variant="warning" size="sm" @click="toast.warning('Disk space running low', 'Warning')">
              Warning
            </UiButton>
            <UiButton variant="danger" size="sm" @click="toast.danger('Failed to connect to server', 'Error')">
              Error
            </UiButton>
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">Modal</p>
          <div class="comp-row">
            <UiButton variant="secondary" icon="layoutTemplate" @click="modalOpen = true">Open modal</UiButton>
            <UiButton variant="success" icon="layoutTemplate" @click="resizableModalOpen = true">Open Resizable modal
            </UiButton>
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">Confirm dialog</p>
          <div class="comp-row">
            <UiButton variant="danger" icon="trash" @click="handleConfirm">Delete item</UiButton>
          </div>
        </div>
      </UiCard>

      <!-- ── DROPDOWN ────────────────────────────────── -->
      <UiCard class="comp-card">
        <template #header>
          <div class="comp-card-header">
            <UiIcon name="menu" :size="16" />
            Dropdown
          </div>
        </template>

        <div class="comp-section">
          <p class="comp-label">Actions menu</p>
          <div class="comp-row">
            <UiDropdown>
              <UiDropdownTrigger class="comp-dropdown-trigger">
                <UiIcon name="dotsVertical" :size="16" />
                <span>Actions</span>
              </UiDropdownTrigger>
              <UiDropdownContent align="start" side="bottom">
                <UiDropdownItem @select="onDropdownAction('Edit')">
                  <UiIcon name="pencil" :size="15" /> Edit
                </UiDropdownItem>
                <UiDropdownItem @select="onDropdownAction('Duplicate')">
                  <UiIcon name="copy" :size="15" /> Duplicate
                </UiDropdownItem>
                <UiDropdownItem @select="onDropdownAction('Export')">
                  <UiIcon name="download" :size="15" /> Export
                </UiDropdownItem>
                <UiDropdownDivider />
                <UiDropdownItem variant="danger" @select="onDropdownAction('Delete')">
                  <UiIcon name="trash" :size="15" /> Delete
                </UiDropdownItem>
              </UiDropdownContent>
            </UiDropdown>

            <UiDropdown>
              <UiDropdownTrigger class="comp-dropdown-trigger comp-dropdown-trigger--primary">
                <UiIcon name="plus" :size="16" />
                <span>New item</span>
              </UiDropdownTrigger>
              <UiDropdownContent align="start" side="bottom">
                <UiDropdownItem @select="onDropdownAction('Document')">
                  <UiIcon name="fileText" :size="15" /> Document
                </UiDropdownItem>
                <UiDropdownItem @select="onDropdownAction('Spreadsheet')">
                  <UiIcon name="table" :size="15" /> Spreadsheet
                </UiDropdownItem>
                <UiDropdownItem @select="onDropdownAction('Presentation')">
                  <UiIcon name="presentation" :size="15" /> Presentation
                </UiDropdownItem>
              </UiDropdownContent>
            </UiDropdown>
          </div>
        </div>

        <div class="comp-divider" />

        <div class="comp-section">
          <p class="comp-label">Tabs</p>
          <UiTabs default-value="overview" variant="pills" size="sm">
            <UiTabsList>
              <UiTabsTrigger value="overview">Overview</UiTabsTrigger>
              <UiTabsTrigger value="analytics">Analytics</UiTabsTrigger>
              <UiTabsTrigger value="settings">Settings</UiTabsTrigger>
              <UiTabsTrigger value="billing" :disabled="true">Billing</UiTabsTrigger>
            </UiTabsList>
            <UiTabsContent value="overview">
              <p class="comp-tab-content">Overview content — summary of activity and key metrics.</p>
            </UiTabsContent>
            <UiTabsContent value="analytics">
              <p class="comp-tab-content">Analytics content — charts and performance data.</p>
            </UiTabsContent>
            <UiTabsContent value="settings">
              <p class="comp-tab-content">Settings content — configure your preferences.</p>
            </UiTabsContent>
          </UiTabs>
        </div>
      </UiCard>

    </div><!-- /comp-grid -->

  </div><!-- /comp-page -->

  <!-- Modal -->
  <UiModal v-model="modalOpen" title="Example modal" description="This is a demonstration of the UiModal component."
    size="md">
    <div class="comp-modal-body">
      <UiInput label="Title" placeholder="Enter a title…" />
      <UiTextArea label="Description" placeholder="Describe this item…" :rows="3" />
      <div class="comp-row comp-row--justify-end">
        <UiButton variant="ghost" @click="modalOpen = false">Cancel</UiButton>
        <UiButton variant="primary" icon="check" @click="modalOpen = false; toast.success('Saved!')">Save</UiButton>
      </div>
    </div>
  </UiModal>
  <UiModal v-model="resizableModalOpen" :resizable="true" title="Resizable example modal"
    description="This is a demonstration of the UiModal resizable component." size="lg">
    <div class="comp-modal-body">
      <UiInput label="Title" placeholder="Enter a title…" />
      <UiTextArea label="Description" placeholder="Describe this item…" :rows="3" />
      <div class="comp-row comp-row--justify-end">
        <UiButton variant="ghost" @click="resizableModalOpen = false">Cancel</UiButton>
        <UiButton variant="primary" icon="check" @click="resizableModalOpen = false; toast.success('Saved!')">Save
        </UiButton>
      </div>
    </div>
  </UiModal>
</template>


<style scoped>
/* Page */
.comp-page {
  padding: 1rem;
  max-width: 1280px;
  margin: 0 auto;
  min-width: 0;
  overflow-x: hidden;
}

@media (min-width: 640px) {
  .comp-page {
    padding: 1.5rem;
  }
}

.ui-subtitle code {
  font-family: ui-monospace, monospace;
  font-size: 0.8em;
  background: var(--color-surface-offset);
  padding: 1px 5px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  color: var(--color-primary);
}

.comp-header-badges {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  flex-shrink: 0;
}

/* Grid */
.comp-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 900px) {
  .comp-grid {
    grid-template-columns: repeat(auto-fill, minmax(480px, 1fr));
  }
}

/* Card */
.comp-card {
  min-width: 0;
}

.comp-card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* Section */
.comp-section {
  padding: 0.875rem 0;
}

.comp-section:first-child {
  padding-top: 0.25rem;
}

.comp-section:last-child {
  padding-bottom: 0.25rem;
}

.comp-section--gap {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.comp-divider {
  height: 1px;
  background: var(--color-border);
  margin: 0 -1.125rem;
}

.comp-label {
  font-size: var(--text-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
  margin-bottom: 0.625rem;
}

/* Rows */
.comp-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.comp-row--wrap {
  flex-wrap: wrap;
}

.comp-row--align-end {
  align-items: flex-end;
}

.comp-row--justify-end {
  justify-content: flex-end;
}

.comp-dropdown-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
}

.comp-dropdown-trigger--primary {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

/* Inline list (badges in context) */
.comp-inline-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.comp-inline-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-md);
  background: var(--color-bg);
}

.comp-inline-text {
  font-size: var(--text-sm);
  color: var(--color-text);
}

/* Form */
.comp-form-cols {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
}

@media (min-width: 560px) {
  .comp-form-cols {
    grid-template-columns: 1fr 1fr;
  }
}

/* Toggles */
.comp-toggle-list {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

/* Tab content */
.comp-tab-content {
  padding: 0.75rem 0 0.25rem;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  line-height: 1.6;
}

/* Modal body */
.comp-modal-body {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  padding-top: 0.25rem;
}
</style>