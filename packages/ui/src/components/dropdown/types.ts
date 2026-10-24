import { type Ref } from "vue"

export type DropdownAlign = 'start' | 'end'
export type DropdownSide = 'top' | 'bottom'
export type DropdownItemTone = 'default' | 'danger'

export interface DropdownContext {
  open: Ref<boolean>
  triggerId: string
  contentId: string
  setOpen: (value: boolean) => void
  toggle: () => void
  triggerRef: HTMLElement | null
  setTriggerRef: (el: HTMLElement | null) => void
  contentRef: HTMLElement | null
  setContentRef: (el: HTMLElement | null) => void
}