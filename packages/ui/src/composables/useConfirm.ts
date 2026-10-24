// packages/ui/src/composables/useConfirm.ts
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

interface ConfirmState {
    open: boolean
    title: string
    message: string
    confirmText: string
    cancelText: string
    variant: ConfirmVariant
    closeOnBackdrop: boolean
    closeOnEsc: boolean
}

const state = ref<ConfirmState>({
    open: false,
    title: '',
    message: '',
    confirmText: 'Conferma',
    cancelText: 'Annulla',
    variant: 'default',
    closeOnBackdrop: true,
    closeOnEsc: true,
})

let resolver: ((value: boolean) => void) | null = null

function resetState() {
    state.value = {
        open: false,
        title: '',
        message: '',
        confirmText: 'Conferma',
        cancelText: 'Annulla',
        variant: 'default',
        closeOnBackdrop: true,
        closeOnEsc: true,
    }
}

function confirm(options: ConfirmOptions): Promise<boolean> {
    if (resolver) {
        resolver(false)
        resolver = null
    }

    state.value = {
        open: true,
        title: options.title,
        message: options.message ?? '',
        confirmText: options.confirmText ?? 'Conferma',
        cancelText: options.cancelText ?? 'Annulla',
        variant: options.variant ?? 'default',
        closeOnBackdrop: options.closeOnBackdrop ?? true,
        closeOnEsc: options.closeOnEsc ?? true,
    }

    return new Promise<boolean>((resolve) => {
        resolver = resolve
    })
}

function resolveConfirm(value: boolean) {
    resolver?.(value)
    resolver = null
    resetState()
}

function onCancel() {
    resolveConfirm(false)
}

function onConfirm() {
    resolveConfirm(true)
}

function close() {
    resolveConfirm(false)
}

export function useConfirm() {
    return {
        confirm,
        state: readonly(state),
        onCancel,
        onConfirm,
        close,
    }
}