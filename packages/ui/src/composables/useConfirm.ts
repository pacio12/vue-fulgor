import { readonly, ref } from 'vue'

export type ConfirmVariant = 'default' | 'danger'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmText?: string
  cancelText?: string
  variant?: ConfirmVariant
  closeOnBackdrop?: boolean
  closeOnEsc?: boolean
}

const defaults = {
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  variant: 'default' as ConfirmVariant,
  closeOnBackdrop: true,
  closeOnEsc: true,
}

const state = ref({ open: false, title: '', ...defaults })

let resolver: ((value: boolean) => void) | null = null

function settle(value: boolean) {
  // The texts stay as they are while the dialog fades out.
  state.value.open = false
  resolver?.(value)
  resolver = null
}

/** Resolves to true when the user confirms. A new request cancels the one still open. */
function confirm(options: ConfirmOptions): Promise<boolean> {
  resolver?.(false)

  const given = Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined))
  state.value = { ...defaults, title: options.title, ...given, open: true }

  return new Promise((resolve) => {
    resolver = resolve
  })
}

export function useConfirm() {
  return {
    confirm,
    state: readonly(state),
    onConfirm: () => settle(true),
    onCancel: () => settle(false),
  }
}
