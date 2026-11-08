export type TabsVariant = 'line' | 'pills'
export type TabsSize = 'sm' | 'md'

export interface TabsContext {
  id: string
  activeTab: string
  variant: TabsVariant
  size: TabsSize
  setActiveTab: (value: string) => void
  registerTrigger: (value: string, el: HTMLElement | null) => void
  getTrigger: (value: string) => HTMLElement | null
}