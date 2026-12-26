import type { InjectionKey } from 'vue'

export type TabsVariant = 'line' | 'pills'
export type TabsSize = 'sm' | 'md'

export interface TabsContext {
  id: string
  readonly activeTab: string
  /** The one tab reachable with Tab: the active one, or the first when none is. */
  readonly focusableTab: string | undefined
  readonly variant: TabsVariant
  readonly size: TabsSize
  setActiveTab: (value: string) => void
  /** Returns a function that removes the tab. */
  registerTab: (tab: { value: string; disabled: boolean }) => () => void
}

export const tabsKey: InjectionKey<TabsContext> = Symbol('ui-tabs')

/** Ids cannot contain spaces. */
export const tabId = (tabs: TabsContext, value: string) => `${tabs.id}-tab-${encodeURIComponent(value)}`
export const panelId = (tabs: TabsContext, value: string) => `${tabs.id}-panel-${encodeURIComponent(value)}`
