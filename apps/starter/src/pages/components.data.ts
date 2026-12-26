export const departmentOptions = [
  { label: 'Design', value: 'design' },
  { label: 'Engineering', value: 'engineering' },
  { label: 'Marketing', value: 'marketing' },
  { label: 'Product', value: 'product' },
]

export const cityOptions = [
  {
    label: 'Italy',
    options: [
      { label: 'Milano', value: 'milano' },
      { label: 'Torino', value: 'torino' },
    ],
  },
  {
    label: 'Germany',
    options: [
      { label: 'Berlin', value: 'berlin' },
      { label: 'Hamburg', value: 'hamburg' },
    ],
  },
]

/** Stands for a request to a server. */
export function searchDepartments(query: string): Promise<typeof departmentOptions> {
  const text = query.trim().toLowerCase()
  const results = departmentOptions.filter(({ label }) => label.toLowerCase().includes(text))
  return new Promise((resolve) => setTimeout(resolve, 400, results))
}

export const buttonVariants = ['primary', 'secondary', 'ghost', 'success', 'warning', 'info', 'danger'] as const
export const badgeVariants = ['primary', 'success', 'warning', 'danger', 'info', 'neutral'] as const

export const alertExamples = [
  { variant: 'info', title: 'Information', text: 'Your session expires in 30 minutes.' },
  { variant: 'success', title: 'Changes saved', text: 'Your profile has been updated.' },
  { variant: 'warning', title: 'Storage almost full', text: 'You are using 90% of your space.' },
  { variant: 'danger', title: 'Payment failed', text: 'Check the card details and try again.' },
] as const

export const billingOptions = [
  { value: 'monthly', label: 'Monthly', hint: 'Billed every month' },
  { value: 'yearly', label: 'Yearly', hint: 'Two months free' },
  { value: 'lifetime', label: 'Lifetime', hint: 'One-time payment' },
]

export const tabs = [
  { value: 'overview', label: 'Overview', text: 'Summary of activity and key metrics.' },
  { value: 'analytics', label: 'Analytics', text: 'Charts and performance data.' },
  { value: 'settings', label: 'Settings', text: 'Preferences of the project.' },
]

export const invoices = [
  { id: 'INV-031', customer: 'Aurora Studio', total: '€ 1,240.00' },
  { id: 'INV-032', customer: 'Nordic Supply', total: '€ 860.50' },
  { id: 'INV-033', customer: 'Lago Travel', total: '€ 2,015.00' },
]

export const invoiceColumns = [
  { key: 'id', label: 'Invoice', sortable: true },
  { key: 'customer', label: 'Customer', sortable: true },
  { key: 'total', label: 'Total', align: 'right' as const },
]
