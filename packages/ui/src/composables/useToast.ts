import { readonly, ref } from 'vue'

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger'

export interface ToastItem {
  id: number
  title?: string
  message?: string
  variant: ToastVariant
  dismissible: boolean
  /** Milliseconds before it disappears, or 0 to keep it until it is closed. */
  duration: number
}

export type ToastOptions = Partial<Omit<ToastItem, 'id'>>

interface Timer {
  remaining: number
  startedAt: number
  handle?: ReturnType<typeof setTimeout>
}

const toasts = ref<ToastItem[]>([])
const timers = new Map<number, Timer>()
let lastId = 0
let paused = false

function startTimer(id: number, timer: Timer) {
  timer.startedAt = Date.now()
  timer.handle = setTimeout(() => remove(id), timer.remaining)
}

function remove(id: number) {
  clearTimeout(timers.get(id)?.handle)
  timers.delete(id)
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

/** Shows a toast and returns its id. Errors stay until they are closed, the others 4 seconds. */
function show(options: ToastOptions) {
  const id = ++lastId
  const variant = options.variant ?? 'info'
  const toast: ToastItem = {
    ...options,
    id,
    variant,
    dismissible: options.dismissible ?? true,
    duration: options.duration ?? (variant === 'danger' ? 0 : 4000),
  }
  toasts.value.push(toast)

  if (toast.duration > 0) {
    const timer: Timer = { remaining: toast.duration, startedAt: 0 }
    timers.set(id, timer)
    if (!paused) startTimer(id, timer)
  }
  return id
}

/** Stops the countdown of every toast, so that they can be read and used. */
function pause() {
  if (paused) return
  paused = true
  for (const timer of timers.values()) {
    clearTimeout(timer.handle)
    timer.remaining -= Date.now() - timer.startedAt
  }
}

function resume() {
  if (!paused) return
  paused = false
  // Leave a moment before they disappear.
  for (const [id, timer] of timers) {
    timer.remaining = Math.max(timer.remaining, 1000)
    startTimer(id, timer)
  }
}

export function useToast() {
  return {
    toasts: readonly(toasts),
    show,
    remove,
    pause,
    resume,
    success: (message: string, title?: string) => show({ message, title, variant: 'success' }),
    info: (message: string, title?: string) => show({ message, title, variant: 'info' }),
    warning: (message: string, title?: string) => show({ message, title, variant: 'warning' }),
    danger: (message: string, title?: string) => show({ message, title, variant: 'danger' }),
  }
}
