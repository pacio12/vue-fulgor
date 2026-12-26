import type { ComputedRef, InjectionKey, Ref } from 'vue'

export type DropdownAlign = 'start' | 'end'
export type DropdownSide = 'top' | 'bottom' | 'left' | 'right'
export type DropdownItemVariant = 'default' | 'danger'

export interface DropdownContext {
  isOpen: ComputedRef<boolean>
  triggerId: string
  contentId: string
  triggerRef: Ref<HTMLElement | null>
  /** Opens the menu with the focus on its first or last item. */
  open: (focus?: 'first' | 'last') => void
  close: () => void
  initialFocus: () => 'first' | 'last'
}

export const dropdownKey: InjectionKey<DropdownContext> = Symbol('ui-dropdown')
