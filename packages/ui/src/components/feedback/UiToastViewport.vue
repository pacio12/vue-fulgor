<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useToast } from '../../composables/useToast'
import UiAlert from './UiAlert.vue'

withDefaults(
  defineProps<{
    /** Accessible name of the area. */
    label?: string
    /** Accessible name of the close buttons. */
    closeLabel?: string
  }>(),
  { label: 'Notifications', closeLabel: 'Close' },
)

const { toasts, remove, pause, resume } = useToast()

const viewportRef = ref<HTMLElement | null>(null)
const isHovered = ref(false)
const isFocused = ref(false)
let returnTarget: HTMLElement | null = null

watch([isHovered, isFocused], ([hovered, focused]) => (hovered || focused ? pause() : resume()))

// A removed element never sends mouseleave or focusout.
watch(
  () => toasts.value.length,
  (length) => {
    if (length) return
    isHovered.value = false
    isFocused.value = false
  },
)

onBeforeUnmount(resume)

function onFocusin(event: FocusEvent) {
  isFocused.value = true
  const from = event.relatedTarget
  if (from instanceof HTMLElement && !viewportRef.value?.contains(from)) returnTarget = from
}

function onFocusout(event: FocusEvent) {
  if (!viewportRef.value?.contains(event.relatedTarget as Node | null)) isFocused.value = false
}

function dismiss(id: number) {
  // Its button is about to disappear, with the focus on it.
  if (viewportRef.value?.contains(document.activeElement)) {
    if (returnTarget?.isConnected) returnTarget.focus()
    else (document.activeElement as HTMLElement).blur()
  }
  remove(id)
}
</script>

<template>
  <Teleport to="body">
    <div
      ref="viewportRef"
      class="ui-toast-viewport"
      role="region"
      :aria-label="label"
      aria-live="polite"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
      @focusin="onFocusin"
      @focusout="onFocusout"
    >
      <TransitionGroup name="ui-toast">
        <UiAlert
          v-for="toast in toasts"
          :key="toast.id"
          class="ui-toast"
          :variant="toast.variant"
          :title="toast.title"
          :dismissible="toast.dismissible"
          :close-label="closeLabel"
          @dismiss="dismiss(toast.id)"
        >
          {{ toast.message }}
        </UiAlert>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
@layer components {
  .ui-toast-viewport {
    position: fixed;
    top: 1rem;
    right: 1rem;
    z-index: var(--vf-z-toast);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    width: min(24rem, calc(100vw - 2rem));
    pointer-events: none;
  }

  .ui-toast {
    box-shadow: var(--vf-shadow-overlay);
    pointer-events: auto;
  }

  .ui-toast-enter-active,
  .ui-toast-leave-active,
  .ui-toast-move {
    transition:
      opacity var(--vf-duration-base) var(--vf-ease),
      transform var(--vf-duration-base) var(--vf-ease);
  }

  .ui-toast-enter-from,
  .ui-toast-leave-to {
    opacity: 0;
    transform: translateY(-0.5rem);
  }
}
</style>
