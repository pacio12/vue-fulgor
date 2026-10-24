// packages/ui/src/composables/useToast.ts
import { readonly, ref } from 'vue'

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger'

export interface ToastItem {
    id: number
    title?: string
    message?: string
    variant: ToastVariant
    dismissible?: boolean
    duration?: number
}

const toasts = ref<ToastItem[]>([])
let toastId = 0

function remove(id: number) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

function show(toast: Omit<ToastItem, 'id'>, duration: number = 4000, dismissible: boolean = true) {
    const id = ++toastId
    const item: ToastItem = {
        id,
        dismissible: dismissible,
        duration: duration,
        ...toast,
    }

    toasts.value.push(item)

    if (item.duration && item.duration > 0) {
        window.setTimeout(() => remove(id), item.duration)
    }

    return id
}

export function useToast() {
    return {
        toasts: readonly(toasts),
        show,
        remove,
        success: (message: string, title?: string) =>
            show({ message, title, variant: 'success' }),
        info: (message: string, title?: string) =>
            show({ message, title, variant: 'info' }),
        warning: (message: string, title?: string) =>
            show({ message, title, variant: 'warning' }),
        danger: (message: string, title?: string) =>
            show({ message, title, variant: 'danger' }),
    }
}