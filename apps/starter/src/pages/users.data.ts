export interface User {
  id: number
  name: string
  email: string
  role: 'Admin' | 'Editor' | 'Viewer'
  status: 'active' | 'invited' | 'suspended'
}

export const users: User[] = [
  { id: 1, name: 'Giulia Rossi', email: 'giulia@example.com', role: 'Admin', status: 'active' },
  { id: 2, name: 'Marco Bianchi', email: 'marco@example.com', role: 'Editor', status: 'invited' },
  { id: 3, name: 'Sara Conti', email: 'sara@example.com', role: 'Viewer', status: 'active' },
  { id: 4, name: 'Luca Verdi', email: 'luca@example.com', role: 'Editor', status: 'suspended' },
  { id: 5, name: 'Anna Neri', email: 'anna@example.com', role: 'Viewer', status: 'active' },
  { id: 6, name: 'Paolo Gialli', email: 'paolo@example.com', role: 'Admin', status: 'active' },
  { id: 7, name: 'Elena Ferri', email: 'elena@example.com', role: 'Editor', status: 'active' },
  { id: 8, name: 'Davide Greco', email: 'davide@example.com', role: 'Viewer', status: 'invited' },
]

export const roleOptions = (['Admin', 'Editor', 'Viewer'] as const).map((role) => ({ label: role, value: role }))

export const userStatuses = {
  active: { label: 'Active', variant: 'success' },
  invited: { label: 'Invited', variant: 'info' },
  suspended: { label: 'Suspended', variant: 'warning' },
} as const
