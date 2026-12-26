<script setup lang="ts">
import { inject, ref } from 'vue'
import { useFloatingPanel } from '../../composables/useFloatingPanel'
import { useOverlay } from '../../composables/useOverlay'
import { isPrintableKey, useTypeahead } from '../../composables/useTypeahead'
import { dropdownKey, type DropdownAlign, type DropdownSide } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    align?: DropdownAlign
    side?: DropdownSide
    offset?: number
  }>(),
  { align: 'start', side: 'bottom', offset: 4 },
)

const dropdown = inject(dropdownKey)
if (!dropdown) throw new Error('UiDropdownContent must be used inside UiDropdown')

const { triggerId, contentId, triggerRef, isOpen, close, initialFocus } = dropdown
const contentRef = ref<HTMLElement | null>(null)

const { floatingStyles } = useFloatingPanel(triggerRef, contentRef, {
  open: isOpen,
  placement: () => `${props.side}-${props.align}` as const,
  offset: () => props.offset,
})

const { zIndex } = useOverlay({
  open: isOpen,
  container: contentRef,
  trigger: triggerRef,
  onClose: close,
  initialFocus: () => {
    const items = getItems()
    return (initialFocus() === 'last' ? items[items.length - 1] : items[0]) ?? contentRef.value
  },
})

function getItems() {
  return Array.from(
    contentRef.value?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? [],
  )
}

const typeahead = useTypeahead(() => getItems().map((item) => ({ label: item.textContent ?? '' })))

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Tab') {
    // The menu is at the end of the page: continue from the trigger.
    triggerRef.value?.focus()
    close()
    return
  }

  const items = getItems()
  if (!items.length) return

  const current = items.indexOf(document.activeElement as HTMLElement)
  let next: number

  if (event.key === 'ArrowDown') next = (current + 1) % items.length
  else if (event.key === 'ArrowUp') next = current <= 0 ? items.length - 1 : current - 1
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = items.length - 1
  else if (isPrintableKey(event) && (event.key !== ' ' || typeahead.isTyping()))
    next = typeahead.search(event.key, current)
  else return

  event.preventDefault()
  items[next]?.focus()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-dropdown">
      <div
        v-if="isOpen"
        :id="contentId"
        ref="contentRef"
        class="ui-dropdown-content"
        :style="[floatingStyles, { zIndex }]"
        role="menu"
        tabindex="-1"
        :aria-labelledby="triggerId"
        v-bind="$attrs"
        @keydown="onKeydown"
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
@layer components {
  .ui-dropdown-content {
    width: max-content;
    min-width: 11rem;
    max-height: var(--vf-panel-max-height, none);
    padding: 0.25rem;
    overflow-y: auto;
    border: 1px solid var(--vf-color-border);
    border-radius: var(--vf-radius-md);
    outline: none;
    background: var(--vf-color-surface);
    box-shadow: var(--vf-shadow-overlay);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
    font-size: var(--vf-text-md);
  }

  .ui-dropdown-enter-active,
  .ui-dropdown-leave-active { transition: opacity var(--vf-duration-fast) var(--vf-ease); }

  .ui-dropdown-enter-from,
  .ui-dropdown-leave-to { opacity: 0; }
}
</style>
