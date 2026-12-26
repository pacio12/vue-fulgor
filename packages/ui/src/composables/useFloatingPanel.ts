import { autoUpdate, flip, offset, shift, size, useFloating, type Placement } from '@floating-ui/vue'
import type { MaybeRefOrGetter, Ref } from 'vue'
import { computed, toValue } from 'vue'

interface UseFloatingPanelOptions {
  open: MaybeRefOrGetter<boolean>
  placement?: MaybeRefOrGetter<Placement>
  offset?: MaybeRefOrGetter<number>
  /** Makes the panel at least as wide as its trigger. */
  matchWidth?: boolean
}

/** Distance kept from the edges of the window. */
const margin = 8

/** Places a panel next to its trigger: it flips, shifts and shrinks to stay in the window. */
export function useFloatingPanel(
  trigger: Ref<HTMLElement | null>,
  panel: Ref<HTMLElement | null>,
  options: UseFloatingPanelOptions,
) {
  const { floatingStyles } = useFloating(trigger, panel, {
    open: () => toValue(options.open),
    placement: () => toValue(options.placement) ?? 'bottom-start',
    strategy: 'fixed',
    // Leaves `transform` free for transitions.
    transform: false,
    whileElementsMounted: autoUpdate,
    middleware: computed(() => [
      offset(toValue(options.offset) ?? 4),
      flip({ padding: margin }),
      shift({ padding: margin }),
      size({
        padding: margin,
        apply({ rects, elements, availableHeight, availableWidth }) {
          const { style } = elements.floating
          style.setProperty('--vf-panel-max-height', `${Math.max(availableHeight, 120)}px`)
          style.maxWidth = `${availableWidth}px`
          if (options.matchWidth) style.minWidth = `${Math.min(rects.reference.width, availableWidth)}px`
        },
      }),
    ]),
  })

  return { floatingStyles }
}
