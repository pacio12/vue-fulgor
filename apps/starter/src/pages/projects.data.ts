export type TaskStatus = 'Not started' | 'In progress' | 'Blocked' | 'Done'
export type TaskPriority = 'Low' | 'Medium' | 'High'

export interface DemoTask extends Record<string, unknown> {
  id: number
  title: string
  project: string
  assignee: string
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
  notes: string
}

export const demoProjects = [
  'Atlas redesign',
  'Customer portal',
  'Mobile launch',
  'Q4 reporting',
]

export const demoAssignees = [
  'Andrea Conti',
  'Giulia Rossi',
  'Luca Bianchi',
  'Marco Ferri',
  'Sara Neri',
]

export const demoTasks: DemoTask[] = [
  {
    id: 1,
    title: 'Review navigation prototype',
    project: 'Atlas redesign',
    assignee: 'Andrea Conti',
    dueDate: '2026-12-02',
    priority: 'High',
    status: 'In progress',
    notes: 'Collect feedback from the design review.',
  },
  {
    id: 2,
    title: 'Map account recovery flow',
    project: 'Customer portal',
    assignee: 'Giulia Rossi',
    dueDate: '2026-12-04',
    priority: 'Medium',
    status: 'Not started',
    notes: 'Include email and authenticator recovery paths.',
  },
  {
    id: 3,
    title: 'Confirm app store screenshots',
    project: 'Mobile launch',
    assignee: 'Marco Ferri',
    dueDate: '2026-11-30',
    priority: 'High',
    status: 'Blocked',
    notes: 'Waiting for the final onboarding copy.',
  },
  {
    id: 4,
    title: 'Validate monthly revenue model',
    project: 'Q4 reporting',
    assignee: 'Sara Neri',
    dueDate: '2026-12-05',
    priority: 'High',
    status: 'In progress',
    notes: 'Compare the model with the finance export.',
  },
  {
    id: 5,
    title: 'Prepare component inventory',
    project: 'Atlas redesign',
    assignee: 'Luca Bianchi',
    dueDate: '2026-12-08',
    priority: 'Low',
    status: 'Done',
    notes: 'Inventory is ready for the handoff.',
  },
  {
    id: 6,
    title: 'Write empty-state guidance',
    project: 'Customer portal',
    assignee: 'Andrea Conti',
    dueDate: '2026-12-09',
    priority: 'Medium',
    status: 'In progress',
    notes: 'Cover first-time use and filtered results.',
  },
  {
    id: 7,
    title: 'Run accessibility walkthrough',
    project: 'Mobile launch',
    assignee: 'Giulia Rossi',
    dueDate: '2026-12-11',
    priority: 'High',
    status: 'Not started',
    notes: 'Check keyboard and screen-reader flows.',
  },
  {
    id: 8,
    title: 'Document source definitions',
    project: 'Q4 reporting',
    assignee: 'Andrea Conti',
    dueDate: '2026-12-12',
    priority: 'Low',
    status: 'Done',
    notes: 'Definitions are linked to each report metric.',
  },
  {
    id: 9,
    title: 'Approve responsive breakpoints',
    project: 'Atlas redesign',
    assignee: 'Sara Neri',
    dueDate: '2026-12-15',
    priority: 'Medium',
    status: 'Not started',
    notes: 'Review tablet and compact desktop layouts.',
  },
  {
    id: 10,
    title: 'Resolve billing edge cases',
    project: 'Customer portal',
    assignee: 'Luca Bianchi',
    dueDate: '2026-12-16',
    priority: 'High',
    status: 'Blocked',
    notes: 'Needs a decision on prorated plan changes.',
  },
  {
    id: 11,
    title: 'Finalize release checklist',
    project: 'Mobile launch',
    assignee: 'Andrea Conti',
    dueDate: '2026-12-17',
    priority: 'Medium',
    status: 'In progress',
    notes: 'Coordinate the store submission and support notes.',
  },
  {
    id: 12,
    title: 'Share the reporting draft',
    project: 'Q4 reporting',
    assignee: 'Marco Ferri',
    dueDate: '2026-12-18',
    priority: 'Low',
    status: 'Not started',
    notes: 'Send the draft to the project stakeholders.',
  },
]

export const projectFilterOptions = [
  { label: 'All projects', value: 'all' },
  ...demoProjects.map((project) => ({ label: project, value: project })),
]

export const taskProjectOptions = demoProjects.map((project) => ({
  label: project,
  value: project,
}))

export const assigneeOptions = demoAssignees.map((assignee) => ({
  label: assignee,
  value: assignee,
}))

export const statusFilterOptions = [
  { label: 'All statuses', value: 'all' },
  { label: 'Not started', value: 'Not started' },
  { label: 'In progress', value: 'In progress' },
  { label: 'Blocked', value: 'Blocked' },
  { label: 'Done', value: 'Done' },
]

export const priorityOptions = [
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
  { label: 'High', value: 'High' },
]

export const taskStatusOptions = statusFilterOptions.slice(1)

