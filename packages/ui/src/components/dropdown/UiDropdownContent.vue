<script setup lang="ts">
import { inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { DropdownAlign, DropdownContext, DropdownSide } from './types'

interface UiDropdownContentProps {
  align?: DropdownAlign
  side?: DropdownSide
  offset?: number
}

const props = withDefaults(defineProps<UiDropdownContentProps>(), {
  align: 'start',
  side: 'bottom',
  offset: 8,
})

const dropdown = inject<DropdownContext>('dropdown')

if (!dropdown) {
  throw new Error('UiDropdownContent must be used inside UiDropdown')
}

const contentRef = ref<HTMLElement | null>(null)
const contentStyle = ref<Record<string, string>>({})

function updatePosition() {
  const trigger = dropdown?.triggerRef
  const content = contentRef.value
  if (!trigger || !content) return

  const triggerRect = trigger.getBoundingClientRect()

  let top = 0
  let left = 0
  let translateX = '0'

  if (props.side === 'bottom') {
    top = triggerRect.bottom + props.offset
  } else {
    top = triggerRect.top - props.offset
  }

  if (props.align === 'start') {
    left = triggerRect.left
    translateX = '0'
  } else {
    left = triggerRect.right
    translateX = '-100%'
  }

  contentStyle.value = {
    position: 'fixed',
    top: `${Math.max(8, top)}px`,
    left: `${Math.max(8, left)}px`,
    transform:
      props.side === 'bottom'
        ? `translateX(${translateX})`
        : `translate(${translateX}, calc(-100%))`,
    zIndex: '999',
  }
}

function close() {
  dropdown?.setOpen(false)
}

function onPointerDown(event: MouseEvent) {
  const target = event.target as Node
  const trigger = dropdown?.triggerRef
  const content = contentRef.value

  if (
    content &&
    !content.contains(target) &&
    trigger &&
    !trigger.contains(target)
  ) {
    close()
  }
}

function onEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    close()
    dropdown?.triggerRef?.focus()
  }
}

function onMenuKeydown(event: KeyboardEvent) {
  const items = Array.from(
    contentRef.value?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [],
  )
  if (!items.length) return

  const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement)
  let nextIndex: number | undefined

  switch (event.key) {
    case 'ArrowDown':
      nextIndex = (currentIndex + 1) % items.length
      break
    case 'ArrowUp':
      nextIndex = (currentIndex - 1 + items.length) % items.length
      break
    case 'Home':
      nextIndex = 0
      break
    case 'End':
      nextIndex = items.length - 1
      break
    default:
      return
  }

  event.preventDefault()
  items[nextIndex]?.focus()
}

watch(
  () => dropdown.open.value,
  async (open) => {
    if (open) {
      await nextTick()
      dropdown.setContentRef(contentRef.value)
      updatePosition()
      contentRef.value?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus()
      window.addEventListener('mousedown', onPointerDown)
      window.addEventListener('keydown', onEscape)
      window.addEventListener('resize', updatePosition)
      window.addEventListener('scroll', updatePosition, true)
    } else {
      window.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onEscape)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  },
  { immediate: true, flush: 'post' }
)

onBeforeUnmount(() => {
  window.removeEventListener('mousedown', onPointerDown)
  window.removeEventListener('keydown', onEscape)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})
</script>

<template>
  <Teleport to="body">
  <Transition name="ui-dropdown">
    <div
      v-if="dropdown.open.value"
      :id="dropdown.contentId"
      ref="contentRef"
      class="ui-dropdown-content"
      :style="contentStyle"
      role="menu"
      :aria-labelledby="dropdown.triggerId"
      @keydown="onMenuKeydown"
    >
      <slot />
    </div>
  </Transition>
</Teleport>
</template>

<style scoped>
@layer components {
  .ui-dropdown-content {
    font-family: var(--vf-font-sans);
    position: fixed;
    width: max-content;
    min-width: 12rem;
    max-width: min(20rem, calc(100vw - 16px));
    padding: var(--space-1);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
  }

  .ui-dropdown-enter-active,
  .ui-dropdown-leave-active {
    transition:
      opacity 160ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-dropdown-enter-from,
  .ui-dropdown-leave-to {
    opacity: 0;
    transform: translateY(-4px);
  }
}
</style>