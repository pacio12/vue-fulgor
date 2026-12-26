<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useOverlay } from '../../composables/useOverlay'
import UiIcon from './UiIcon.vue'

export interface ModalLabels {
  dialog: string
  close: string
  expand: string
  restore: string
}

// The root is a teleport: native attributes go to the dialog.
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    description?: string
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen'
    closeOnBackdrop?: boolean
    closeOnEsc?: boolean
    /** Adds a button that switches to full screen and back. */
    resizable?: boolean
    initialFocus?: 'close' | 'dialog' | (string & {})
    /** Texts to replace, for example to translate them. */
    labels?: Partial<ModalLabels>
  }>(),
  {
    size: 'md',
    closeOnBackdrop: true,
    closeOnEsc: true,
    initialFocus: 'close',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'close'): void
}>()

const texts = computed<ModalLabels>(() => ({
  dialog: 'Dialog',
  close: 'Close dialog',
  expand: 'Enter full screen',
  restore: 'Exit full screen',
  ...props.labels,
}))

const dialogRef = ref<HTMLElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)
const id = `ui-modal-${useId()}`

// `null` until the user presses the full screen button.
const expanded = ref<boolean | null>(null)
const isFullscreen = computed(() => expanded.value ?? props.size === 'fullscreen')
const currentSize = computed(() => {
  if (isFullscreen.value) return 'fullscreen'
  return props.size === 'fullscreen' ? 'lg' : props.size
})

watch(
  () => props.modelValue,
  (open) => {
    if (open) expanded.value = null
  },
)

const { zIndex, wasTopOnPress } = useOverlay({
  open: () => props.modelValue,
  container: dialogRef,
  modal: true,
  closeOnEscape: () => props.closeOnEsc,
  onClose: closeModal,
  initialFocus: () => {
    if (props.initialFocus === 'dialog') return dialogRef.value
    if (props.initialFocus !== 'close') {
      const target = dialogRef.value?.querySelector<HTMLElement>(props.initialFocus)
      if (target) return target
    }
    return closeButtonRef.value
  },
})

function closeModal() {
  // Its buttons can still be pressed while it fades out.
  if (!props.modelValue) return
  emit('update:modelValue', false)
  emit('close')
}

// A click counts only if it also began on the backdrop, not when a text selection ends
// there, and if no other overlay was open above this one.
let isBackdropPressed = false

function onBackdropPointerdown(event: PointerEvent) {
  isBackdropPressed = event.target === event.currentTarget && wasTopOnPress()
}

function onBackdropClick(event: MouseEvent) {
  if (props.closeOnBackdrop && isBackdropPressed && event.target === event.currentTarget) closeModal()
  isBackdropPressed = false
}
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-modal-fade" appear>
      <div
        v-if="modelValue"
        class="ui-modal-backdrop"
        :class="{ 'ui-modal-backdrop--fullscreen': isFullscreen }"
        :style="{ zIndex }"
        @pointerdown="onBackdropPointerdown"
        @click="onBackdropClick"
      >
        <div
          ref="dialogRef"
          class="ui-modal"
          :class="`ui-modal--${currentSize}`"
          role="dialog"
          aria-modal="true"
          :aria-label="title ? undefined : texts.dialog"
          :aria-labelledby="title ? `${id}-title` : undefined"
          :aria-describedby="description ? `${id}-description` : undefined"
          tabindex="-1"
          v-bind="$attrs"
        >
          <div class="ui-modal__header">
            <slot name="icon" />

            <div class="ui-modal__heading">
              <h2 v-if="title" :id="`${id}-title`" class="ui-modal__title">{{ title }}</h2>
              <p v-if="description" :id="`${id}-description`" class="ui-modal__description">
                {{ description }}
              </p>
            </div>

            <div class="ui-modal__actions">
              <button
                v-if="resizable"
                type="button"
                class="ui-modal__action"
                :aria-label="isFullscreen ? texts.restore : texts.expand"
                @click="expanded = !isFullscreen"
              >
                <UiIcon :name="isFullscreen ? 'minimize' : 'scaling'" />
              </button>

              <button
                ref="closeButtonRef"
                type="button"
                class="ui-modal__action"
                :aria-label="texts.close"
                @click="closeModal"
              >
                <UiIcon name="x" />
              </button>
            </div>
          </div>

          <div v-if="$slots.default" class="ui-modal__body">
            <slot />
          </div>

          <div v-if="$slots.footer" class="ui-modal__footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
@layer components {
  .ui-modal-backdrop {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: var(--vf-color-overlay);
  }

  .ui-modal-backdrop--fullscreen { padding: 0; }

  .ui-modal {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: min(90dvh, 60rem);
    overflow: hidden;
    border: 1px solid var(--vf-color-border);
    border-radius: var(--vf-radius-lg);
    outline: none;
    background: var(--vf-color-surface);
    box-shadow: var(--vf-shadow-overlay);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
    font-size: var(--vf-text-md);
  }

  .ui-modal--sm { max-width: 26rem; }
  .ui-modal--md { max-width: 32rem; }
  .ui-modal--lg { max-width: 42rem; }
  .ui-modal--xl { max-width: 56rem; }

  .ui-modal--fullscreen {
    height: 100dvh;
    max-height: none;
    border: 0;
    border-radius: 0;
  }

  .ui-modal__header {
    display: flex;
    align-items: flex-start;
    flex-shrink: 0;
    gap: 0.75rem;
    padding: 1.25rem;
  }

  .ui-modal__heading {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .ui-modal__title {
    font-size: var(--vf-text-lg);
    font-weight: var(--vf-font-weight-semibold);
    line-height: 1.5rem;
  }

  .ui-modal__description {
    margin-top: 0.25rem;
    color: var(--vf-color-text-muted);
    line-height: 1.5;
  }

  .ui-modal__actions {
    display: flex;
    flex-shrink: 0;
    gap: 0.25rem;
    margin: -0.375rem -0.375rem 0 0;
  }

  .ui-modal__action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--vf-control-height-md);
    height: var(--vf-control-height-md);
    border-radius: var(--vf-radius-md);
    color: var(--vf-color-text-muted);
    cursor: pointer;
    transition:
      background-color var(--vf-duration-fast) var(--vf-ease),
      color var(--vf-duration-fast) var(--vf-ease);
  }

  .ui-modal__action:hover { background: var(--vf-color-surface-muted); color: var(--vf-color-text); }

  .ui-modal__action:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: 0;
  }

  .ui-modal__body {
    flex: 1;
    min-height: 0;
    padding: 0.25rem 1.25rem 1.25rem;
    overflow: auto;
  }

  .ui-modal__footer {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5rem;
    padding: 0.875rem 1.25rem;
    border-top: 1px solid var(--vf-color-border);
  }

  .ui-modal-fade-enter-active,
  .ui-modal-fade-leave-active { transition: opacity var(--vf-duration-base) var(--vf-ease); }

  .ui-modal-fade-enter-active .ui-modal { transition: translate var(--vf-duration-base) var(--vf-ease); }

  .ui-modal-fade-enter-from,
  .ui-modal-fade-leave-to { opacity: 0; }

  .ui-modal-fade-enter-from .ui-modal { translate: 0 0.5rem; }
}
</style>
