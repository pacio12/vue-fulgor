export const profile = {
  name: 'Demo user',
  email: 'demo@example.com',
  language: 'en',
}

export const languageOptions = [
  { label: 'English', value: 'en' },
  { label: 'Italiano', value: 'it' },
  { label: 'Deutsch', value: 'de' },
]

export const notificationChannels = [
  { id: 'alerts', label: 'Critical alerts', hint: 'As soon as a device goes offline.', enabled: true },
  { id: 'tasks', label: 'Assigned activities', hint: 'When someone assigns an activity to you.', enabled: true },
  { id: 'digest', label: 'Weekly summary', hint: 'Every Monday morning.', enabled: false },
]
