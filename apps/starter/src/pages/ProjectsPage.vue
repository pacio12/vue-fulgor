<script setup lang="ts">
import { computed, h, ref } from 'vue'
import {
  UiBadge,
  UiAlert,
  UiButton,
  UiDataTable,
  UiDropdown,
  UiDropdownContent,
  UiDropdownItem,
  UiDropdownTrigger,
  UiIcon,
  UiInput,
  UiModal,
  UiSelect,
  UiTextArea,
  type DataTableColumn,
  useConfirm,
  useToast,
} from '@vue-fulgor/ui'
import { downloadCsv } from '../utils/downloadCsv'
import { formatDate } from '../utils/formatDate'
import {
  demoTasks,
  assigneeOptions,
  priorityOptions,
  projectFilterOptions,
  statusFilterOptions,
  taskProjectOptions,
  taskStatusOptions,
  type DemoTask,
  type TaskPriority,
  type TaskStatus,
} from './projects.data'

interface TaskDraft {
  title: string
  project: string
  assignee: string
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
  notes: string
}

const currentUser = 'Andrea Conti'
const tasks = ref<DemoTask[]>(demoTasks.map((task) => ({ ...task })))
const projectFilter = ref('all')
const statusFilter = ref('all')
const search = ref('')
const selectedTasks = ref<DemoTask[]>([])
const taskModalOpen = ref(false)
const editingTaskId = ref<number | null>(null)
const titleError = ref('')
const projectError = ref('')
const draft = ref<TaskDraft>(emptyDraft())

const toast = useToast()
const confirm = useConfirm()

/** The notes are shown below the title, in the same column. */
function activityText(task: DemoTask) {
  return `${task.title} ${task.notes}`
}

/** The table searches its columns too: this has to find the same rows, for the count and the export. */
const visibleTasks = computed(() => {
  const query = search.value.toLowerCase()
  return tasks.value.filter((task) =>
    [activityText(task), task.project, task.assignee, task.dueDate, task.priority, task.status]
      .some((value) => value.toLowerCase().includes(query)) &&
    (projectFilter.value === 'all' || task.project === projectFilter.value) &&
    (statusFilter.value === 'all' || task.status === statusFilter.value),
  )
})

function count(value: number, singular: string, plural: string) {
  return `${value} ${value === 1 ? singular : plural}`
}

const summary = computed(() => {
  const projects = new Set(visibleTasks.value.map((task) => task.project)).size
  return `${count(visibleTasks.value.length, 'activity', 'activities')} in ${count(projects, 'project', 'projects')}`
})

const taskColumns: DataTableColumn<DemoTask>[] = [
  {
    id: 'title',
    accessorFn: activityText,
    header: 'Activity',
    cell: ({ row }) =>
      h('div', { class: 'min-w-48' }, [
        h(
          'strong',
          { class: 'block font-semibold' },
          row.original.title,
        ),
        h(
          'span',
          { class: 'mt-1 block max-w-64 text-vf-xs text-vf-text-muted' },
          row.original.notes,
        ),
      ]),
  },
  {
    accessorKey: 'project',
    header: 'Project',
  },
  {
    accessorKey: 'assignee',
    header: 'Assignee',
  },
  {
    accessorKey: 'dueDate',
    header: 'Due date',
    cell: ({ row }) =>
      h(
        'time',
        { datetime: row.original.dueDate },
        formatDate(row.original.dueDate, { year: 'numeric' }),
      ),
  },
  {
    accessorKey: 'priority',
    header: 'Priority',
    cell: ({ row }) =>
      h(
        UiBadge,
        { variant: priorityVariant(row.original.priority) },
        { default: () => row.original.priority },
      ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) =>
      h(
        UiBadge,
        { variant: statusVariant(row.original.status) },
        { default: () => row.original.status },
      ),
  },
  {
    id: 'actions',
    header: 'Actions',
    enableSorting: false,
    cell: ({ row }) =>
      h(UiButton, {
        variant: 'ghost',
        size: 'sm',
        icon: 'pencil',
        'aria-label': `Edit ${row.original.title}`,
        onClick: () => editTask(row.original),
      }),
  },
]

function emptyDraft(): TaskDraft {
  return {
    title: '',
    project: '',
    assignee: currentUser,
    dueDate: '',
    priority: 'Medium',
    status: 'Not started',
    notes: '',
  }
}

function statusVariant(status: TaskStatus) {
  const variants: Record<TaskStatus, 'neutral' | 'info' | 'warning' | 'success'> = {
    'Not started': 'neutral',
    'In progress': 'info',
    Blocked: 'warning',
    Done: 'success',
  }

  return variants[status]
}

function priorityVariant(priority: TaskPriority) {
  const variants: Record<TaskPriority, 'neutral' | 'info' | 'danger'> = {
    Low: 'neutral',
    Medium: 'info',
    High: 'danger',
  }

  return variants[priority]
}

function openNewTask() {
  editingTaskId.value = null
  draft.value = emptyDraft()
  titleError.value = ''
  projectError.value = ''
  taskModalOpen.value = true
}

function editTask(task: DemoTask) {
  editingTaskId.value = task.id
  draft.value = {
    title: task.title,
    project: task.project,
    assignee: task.assignee,
    dueDate: task.dueDate,
    priority: task.priority,
    status: task.status,
    notes: task.notes,
  }
  titleError.value = ''
  projectError.value = ''
  taskModalOpen.value = true
}

function saveTask() {
  const title = draft.value.title.trim()
  titleError.value = title ? '' : 'Enter an activity name.'
  projectError.value = draft.value.project ? '' : 'Choose a project.'

  if (!title || !draft.value.project) return

  const savedTask = { ...draft.value, title }

  if (editingTaskId.value === null) {
    const nextId = Math.max(0, ...tasks.value.map((task) => task.id)) + 1
    tasks.value = [{ id: nextId, ...savedTask }, ...tasks.value]
    toast.success('The activity was added to the demo workspace.')
  } else {
    tasks.value = tasks.value.map((task) =>
      task.id === editingTaskId.value
        ? { ...task, ...savedTask }
        : task,
    )
    toast.success('Your activity changes were saved.')
  }

  taskModalOpen.value = false
}

async function deleteTask() {
  if (editingTaskId.value === null) return

  const accepted = await confirm.confirm({
    title: 'Delete this activity?',
    message: 'This will remove it from the in-memory demo workspace.',
    variant: 'danger',
    confirmText: 'Delete activity',
  })

  if (!accepted) return

  tasks.value = tasks.value.filter((task) => task.id !== editingTaskId.value)
  taskModalOpen.value = false
  toast.info('The activity was removed from the demo workspace.')
}

function markSelectedDone() {
  if (!selectedTasks.value.length) return

  const selectedIds = new Set(selectedTasks.value.map((task) => task.id))
  tasks.value = tasks.value.map((task) =>
    selectedIds.has(task.id) ? { ...task, status: 'Done' } : task,
  )
  toast.success(`${count(selectedTasks.value.length, 'activity', 'activities')} marked as done.`)
}

function exportTasks() {
  downloadCsv(
    'vue-fulgor-demo-activities',
    ['Activity', 'Project', 'Assignee', 'Due date', 'Priority', 'Status'],
    visibleTasks.value.map((task) => [
      task.title,
      task.project,
      task.assignee,
      task.dueDate,
      task.priority,
      task.status,
    ]),
  )
  toast.success('The visible activities were exported.')
}

async function resetDemo() {
  const accepted = await confirm.confirm({
    title: 'Reset demo data?',
    message: 'This restores the original sample activities and removes your changes.',
    variant: 'default',
    confirmText: 'Reset demo',
  })

  if (!accepted) return

  tasks.value = demoTasks.map((task) => ({ ...task }))
  projectFilter.value = 'all'
  statusFilter.value = 'all'
  search.value = ''
  toast.success('The sample workspace has been restored.')
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="ui-title">Projects &amp; activities</h1>
        <p class="ui-subtitle">
          Keep project work visible and move the next activity forward.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton
          icon="plus"
          @click="openNewTask"
        >
          New activity
        </UiButton>
      </div>
    </header>

    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="flex flex-wrap items-end gap-3">
        <UiSelect
          v-model="projectFilter"
          label="Project"
          :options="projectFilterOptions"
        />
        <UiSelect
          v-model="statusFilter"
          label="Status"
          :options="statusFilterOptions"
        />
      </div>

      <p class="text-vf-sm text-vf-text-muted" aria-live="polite">
        {{ summary }}
      </p>
    </div>

    <UiDataTable
      :data="visibleTasks"
      :columns="taskColumns"
      :search="search"
      selectable
      search-placeholder="Search activities"
      :initial-page-size="8"
      :page-size-options="[8, 12, 25]"
      empty-title="No activities match these filters"
      empty-text="Choose another project or status, or add a new activity."
      @update:search="search = $event"
      @update:selection="selectedTasks = $event"
    >
      <template #actions>
        <UiDropdown>
          <UiDropdownTrigger class="menu-button">
            Workspace actions
            <UiIcon name="chevronDown" :size="16" />
          </UiDropdownTrigger>
          <UiDropdownContent align="end">
            <UiDropdownItem @select="exportTasks">
              Export visible activities
            </UiDropdownItem>
            <UiDropdownItem @select="resetDemo">
              Reset demo data
            </UiDropdownItem>
          </UiDropdownContent>
        </UiDropdown>
      </template>

      <template #bulk-actions>
        <UiButton
          variant="secondary"
          @click="markSelectedDone"
        >
          Mark as done
        </UiButton>
      </template>
    </UiDataTable>

    <UiAlert
      variant="info"
      title="Sample workspace"
    >
      Changes are kept in memory and reset when you leave the page.
      The dataset lives separately from this page in
      <code class="font-vf-mono">projects.data.ts</code>.
    </UiAlert>

    <UiModal
      v-model="taskModalOpen"
      :title="editingTaskId === null ? 'New activity' : 'Edit activity'"
      description="Update project work in the local demo workspace."
      size="lg"
    >
      <form
        id="project-task-form"
        class="grid gap-4 sm:grid-cols-2"
        @submit.prevent="saveTask"
      >
        <UiInput
          v-model="draft.title"
          id="activity-title"
          label="Activity name"
          placeholder="e.g. Review onboarding flow"
          :error="titleError"
          required
        />

        <UiSelect
          v-model="draft.project"
          label="Project"
          placeholder="Choose a project"
          :options="taskProjectOptions"
          :error="projectError"
        />

        <UiSelect
          v-model="draft.assignee"
          label="Assignee"
          :options="assigneeOptions"
        />

        <UiInput
          v-model="draft.dueDate"
          id="activity-due-date"
          label="Due date"
          type="date"
          max="9999-12-31"
          required
        />

        <UiSelect
          v-model="draft.priority"
          label="Priority"
          :options="priorityOptions"
        />

        <UiSelect
          v-model="draft.status"
          label="Status"
          :options="taskStatusOptions"
        />

        <UiTextArea
          v-model="draft.notes"
          class="sm:col-span-2"
          label="Notes"
          placeholder="Add context for the team"
          :rows="3"
        />
      </form>

      <template #footer>
        <UiButton
          v-if="editingTaskId !== null"
          variant="danger"
          class="mr-auto"
          @click="deleteTask"
        >
          Delete activity
        </UiButton>
        <UiButton
          variant="secondary"
          @click="taskModalOpen = false"
        >
          Cancel
        </UiButton>
        <UiButton
          type="submit"
          form="project-task-form"
        >
          {{ editingTaskId === null ? 'Create activity' : 'Save changes' }}
        </UiButton>
      </template>
    </UiModal>
  </div>
</template>
