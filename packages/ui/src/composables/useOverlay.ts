import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

export type OverlayCloseReason = 'escape' | 'outside'

export interface UseOverlayOptions {
  open: MaybeRefOrGetter<boolean>
  /** The element that holds the overlay. It must exist while `open` is true. */
  container: Ref<HTMLElement | null>
  /** Asked to close: set `open` to false. */
  onClose: (reason: OverlayCloseReason) => void
  /** Locks the page behind the overlay and keeps the focus inside. */
  modal?: boolean
  /** Keeps the focus inside without locking the page. Always true for modals. */
  trapFocus?: boolean
  closeOnEscape?: MaybeRefOrGetter<boolean>
  /** Closes on a press outside the container. A modal has to handle its own backdrop. */
  closeOnOutside?: MaybeRefOrGetter<boolean>
  /** The element that opened the overlay: pressing it does not count as outside. */
  trigger?: MaybeRefOrGetter<HTMLElement | null | undefined>
  /** What to focus on opening. Return null to leave the focus where it is. */
  initialFocus?: () => HTMLElement | null | undefined
}

interface Layer {
  /** What gets the focus back on closing. */
  returnTarget: HTMLElement | null
  level: number
  modal: boolean
  trapFocus: boolean
  container: () => HTMLElement | null
  trigger: () => HTMLElement | null | undefined
  closeOnEscape: () => boolean
  closeOnOutside: () => boolean
  onClose: (reason: OverlayCloseReason) => void
}

// Toasts stay above every overlay: with the default tokens there are 10 levels below them.
const maxLevel = 9

/** Open overlays, in opening order. */
const layers: Layer[] = []

const focusableSelector = [
  'a[href]',
  'area[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'summary',
  'iframe',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',')

/** Elements reachable with Tab inside `container`. */
export function getTabbable(container: HTMLElement): HTMLElement[] {
  const elements = Array.from(container.querySelectorAll<HTMLElement>(focusableSelector)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.closest('[inert]') &&
      (typeof element.checkVisibility !== 'function' ||
        element.checkVisibility({ visibilityProperty: true })),
  )

  // Tab only stops at the checked radio of a group.
  return elements.filter((element) => {
    if (!(element instanceof HTMLInputElement) || element.type !== 'radio' || element.checked) return true
    return !elements.some(
      (other) =>
        other instanceof HTMLInputElement &&
        other.type === 'radio' &&
        other.name === element.name &&
        other.form === element.form &&
        other.checked,
    )
  })
}

function containsFocus(layer: Layer) {
  return layer.container()?.contains(document.activeElement) ?? false
}

function focusLayer(layer: Layer) {
  const container = layer.container()
  if (!container) return
  const target = getTabbable(container)[0] ?? container
  target.focus({ preventScroll: true })
}

function onKeydown(event: KeyboardEvent) {
  const top = layers[layers.length - 1]
  if (!top || event.defaultPrevented || event.isComposing) return

  if (event.key === 'Escape') {
    // Only the top layer reacts, even when it chooses to stay open.
    event.preventDefault()
    if (top.closeOnEscape()) top.onClose('escape')
    return
  }

  if (event.key !== 'Tab') return

  const layer = [...layers].reverse().find((other) => other.trapFocus || containsFocus(other))
  const container = layer?.trapFocus && layer.container()
  if (!container) return

  const tabbable = getTabbable(container)
  const first = tabbable[0]
  const last = tabbable[tabbable.length - 1]
  const active = document.activeElement

  if (!first || !last) {
    event.preventDefault()
    container.focus()
  } else if (event.shiftKey && (active === first || active === container || !container.contains(active))) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !container.contains(active))) {
    event.preventDefault()
    first.focus()
  }
}

/** Brings back a focus that left the innermost trap, for instance through the browser's toolbar. */
function onFocusin(event: FocusEvent) {
  const target = event.target as Node
  for (let index = layers.length - 1; index >= 0; index--) {
    const layer = layers[index]
    if (layer.container()?.contains(target)) return
    if (!layer.trapFocus) continue
    focusLayer(layer)
    return
  }
}

/** The top layer when the last press began, before that press closed anything. */
let pressedLayer: Layer | undefined

function onPointerdown(event: Event) {
  pressedLayer = layers[layers.length - 1]
  const target = event.target as Node
  for (const layer of [...layers].reverse()) {
    if (layer.modal || !layer.closeOnOutside()) return
    if (layer.container()?.contains(target) || layer.trigger()?.contains(target)) return
    layer.onClose('outside')
  }
}

// ── Page scroll ───────────────────────────────────────────────────────
let unlockScroll: (() => void) | null = null

function syncScrollLock() {
  const shouldLock = layers.some((layer) => layer.modal)

  if (!shouldLock) {
    unlockScroll?.()
    unlockScroll = null
    return
  }
  if (unlockScroll) return

  const root = document.documentElement
  const { overflow } = root.style
  const { paddingRight } = document.body.style
  const scrollbarWidth = window.innerWidth - root.clientWidth

  root.style.overflow = 'hidden'
  // Without the scrollbar the page would get wider and shift.
  if (scrollbarWidth > 0) {
    const current = parseFloat(getComputedStyle(document.body).paddingRight) || 0
    document.body.style.paddingRight = `${current + scrollbarWidth}px`
  }

  unlockScroll = () => {
    root.style.overflow = overflow
    document.body.style.paddingRight = paddingRight
  }
}

function addLayer(layer: Layer) {
  if (!layers.length) {
    document.addEventListener('keydown', onKeydown)
    document.addEventListener('focusin', onFocusin)
    document.addEventListener('pointerdown', onPointerdown, true)
  }
  layer.level = Math.min((layers[layers.length - 1]?.level ?? -1) + 1, maxLevel)
  layers.push(layer)
  syncScrollLock()
}

function removeLayer(layer: Layer) {
  const index = layers.indexOf(layer)
  if (index < 0) return
  layers.splice(index, 1)
  syncScrollLock()
  if (!layers.length) {
    document.removeEventListener('keydown', onKeydown)
    document.removeEventListener('focusin', onFocusin)
    document.removeEventListener('pointerdown', onPointerdown, true)
  }
}

/**
 * Behavior shared by everything that opens above the page: stacking order, Escape and
 * outside presses for the top layer only, scroll lock, focus trap and focus return.
 */
export function useOverlay(options: UseOverlayOptions) {
  const level = ref(0)
  // The template ref is already empty while the overlay fades out, but the focus is still inside.
  let element: HTMLElement | null = null

  const layer: Layer = {
    returnTarget: null,
    level: 0,
    modal: options.modal ?? false,
    trapFocus: options.modal || (options.trapFocus ?? false),
    container: () => options.container.value,
    trigger: () => toValue(options.trigger),
    closeOnEscape: () => toValue(options.closeOnEscape) ?? true,
    closeOnOutside: () => toValue(options.closeOnOutside) ?? true,
    onClose: options.onClose,
  }

  async function activate() {
    if (layers.includes(layer)) return
    const active = document.activeElement
    layer.returnTarget = active instanceof HTMLElement && active !== document.body ? active : null
    addLayer(layer)
    level.value = layer.level

    await nextTick()
    if (!layers.includes(layer)) return
    element = layer.container()
    if (options.initialFocus) options.initialFocus()?.focus({ preventScroll: true })
    else if (layer.trapFocus && !containsFocus(layer)) focusLayer(layer)
  }

  function deactivate() {
    if (!layers.includes(layer)) return
    const active = document.activeElement
    // The focus may already have moved on, for instance to an overlay opened by this one.
    const hadFocus = !active || active === document.body || (element?.contains(active) ?? false)
    removeLayer(layer)
    if (!hadFocus) {
      // An overlay opened from this one can no longer give the focus back to it.
      for (const other of layers) {
        if (element?.contains(other.returnTarget)) other.returnTarget = layer.returnTarget
      }
      return
    }

    const target = layer.returnTarget?.isConnected ? layer.returnTarget : toValue(options.trigger)
    if (target?.isConnected) {
      target.focus({ preventScroll: true })
      return
    }
    const below = [...layers].reverse().find((other) => other.trapFocus)
    if (below) focusLayer(below)
  }

  // Not immediate: on the server there is no document.
  onMounted(() => {
    if (toValue(options.open)) activate()
  })
  watch(
    () => toValue(options.open),
    (open) => (open ? activate() : deactivate()),
    { flush: 'post' },
  )
  onBeforeUnmount(deactivate)

  return {
    /** Later overlays go above earlier ones, wherever they are in the page. */
    zIndex: computed(() => `calc(var(--vf-z-overlay) + ${level.value})`),
    /** Whether nothing was open above when the current press of the pointer began. */
    wasTopOnPress: () => pressedLayer === layer,
  }
}
