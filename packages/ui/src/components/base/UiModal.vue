<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'

const props = withDefaults(defineProps<{
  modelValue: boolean
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen'
  closeOnBackdrop?: boolean
  closeOnEsc?: boolean
  resizable?: boolean
  initialFocus?: 'close' | 'dialog' | string
}>(), {
  size: 'md',
  closeOnBackdrop: true,
  closeOnEsc: true,
  resizable: false,
  initialFocus: 'close',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'close'): void
}>()

const overlayRef = ref<HTMLElement | null>(null)
const dialogRef = ref<HTMLElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)

const initialSize = ref(props.size)
const currentSize = ref(props.size)
const isResizing = ref(false)
const previousActiveElement = ref<HTMLElement | null>(null)
const scrollY = ref(0)
const bodyScrollLocked = ref(false)

const titleId = `ui-modal-title-${Math.random().toString(36).slice(2, 9)}`
const descriptionId = `ui-modal-description-${Math.random().toString(36).slice(2, 9)}`

const sizeClass = computed(() => `ui-modal--${currentSize.value}`)
const isFullscreen = computed(() => currentSize.value === 'fullscreen')

const focusableSelectors = [
  'a[href]',
  'area[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'button:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function getFocusableElements() {
  if (!dialogRef.value) return []
  return Array.from(dialogRef.value.querySelectorAll<HTMLElement>(focusableSelectors))
      .filter((el) => {
        const isHidden = el.getAttribute('aria-hidden') === 'true'
        const isDisabled = el.hasAttribute('disabled')
        return !isHidden && !isDisabled
      })
}

function lockBodyScroll() {
  if (bodyScrollLocked.value) return
  scrollY.value = window.scrollY
  document.body.style.position = 'fixed'
  document.body.style.top = `-${scrollY.value}px`
  document.body.style.left = '0'
  document.body.style.right = '0'
  document.body.style.width = '100%'
  document.body.style.overflow = 'hidden'
  bodyScrollLocked.value = true
}

function unlockBodyScroll() {
  if (!bodyScrollLocked.value) return
  document.body.style.position = ''
  document.body.style.top = ''
  document.body.style.left = ''
  document.body.style.right = ''
  document.body.style.width = ''
  document.body.style.overflow = ''
  window.scrollTo(0, scrollY.value)
  bodyScrollLocked.value = false
}

function closeModal() {
  emit('update:modelValue', false)
  emit('close')
}

function onBackdropClick(event: MouseEvent) {
  if (!props.closeOnBackdrop) return
  if (event.target === overlayRef.value) {
    closeModal()
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!props.modelValue) return

  if (event.key === 'Escape' && props.closeOnEsc) {
    event.preventDefault()
    closeModal()
    return
  }

  if (event.key !== 'Tab') return

  const focusable = getFocusableElements()
  if (!focusable.length) {
    event.preventDefault()
    dialogRef.value?.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement as HTMLElement | null

  if (event.shiftKey) {
    if (active === first || active === dialogRef.value) {
      event.preventDefault()
      last.focus()
    }
  } else {
    if (active === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

async function focusInitialElement() {
  await nextTick()

  if (props.initialFocus === 'dialog') {
    dialogRef.value?.focus()
    return
  }

  if (props.initialFocus && props.initialFocus !== 'close') {
    const explicitTarget = dialogRef.value?.querySelector<HTMLElement>(props.initialFocus)
    if (explicitTarget) {
      explicitTarget.focus()
      return
    }
  }

  if (closeButtonRef.value) {
    closeButtonRef.value.focus()
    return
  }

  const focusable = getFocusableElements()
  if (focusable.length) {
    focusable[0].focus()
    return
  }

  dialogRef.value?.focus()
}

function toggleResizeModal() {
  isResizing.value = true

  if (currentSize.value === 'fullscreen') {
    currentSize.value = initialSize.value === 'fullscreen' ? 'lg' : initialSize.value
  } else {
    currentSize.value = 'fullscreen'
  }

  window.setTimeout(() => {
    isResizing.value = false
  }, 280)
}

watch(
    () => props.size,
    (newSize) => {
      initialSize.value = newSize
      if (!props.modelValue || currentSize.value !== 'fullscreen') {
        currentSize.value = newSize
      }
    }
)

watch(
    () => props.modelValue,
    async (isOpen) => {
      if (isOpen) {
        previousActiveElement.value = document.activeElement as HTMLElement | null
        lockBodyScroll()
        await focusInitialElement()
        document.addEventListener('keydown', onKeydown)
      } else {
        document.removeEventListener('keydown', onKeydown)
        unlockBodyScroll()
        await nextTick()
        previousActiveElement.value?.focus?.()
        previousActiveElement.value = null
      }
    }
)

onMounted(() => {
  currentSize.value = props.size
  initialSize.value = props.size
  if (props.modelValue) {
    previousActiveElement.value = document.activeElement as HTMLElement | null
    lockBodyScroll()
    focusInitialElement()
    document.addEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  unlockBodyScroll()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-modal-fade" appear>
      <div
          v-if="modelValue"
          ref="overlayRef"
          class="ui-modal-overlay"
          :class="{ 'ui-modal-overlay--fullscreen': isFullscreen }"
          @click="onBackdropClick"
      >
        <div class="ui-modal-shell">
          <div
              ref="dialogRef"
              class="ui-modal flex flex-col"
              :class="[sizeClass, { 'ui-modal--resizing': isResizing }]"
              role="dialog"
              aria-modal="true"
              :aria-label="title ? undefined : 'Dialog'"
              :aria-labelledby="title ? titleId : undefined"
              :aria-describedby="description ? descriptionId : undefined"
              tabindex="-1"
          >
            <div class="ui-modal__header">
              <div class="ui-modal__heading">
                <h2 v-if="title" :id="titleId" class="ui-modal__title">
                  {{ title }}
                </h2>
                <p v-if="description" :id="descriptionId" class="ui-modal__description">
                  {{ description }}
                </p>
              </div>

              <div class="ui-modal__actions">
                <button
                    v-if="resizable"
                    type="button"
                    class="ui-modal__close"
                    :aria-label="isFullscreen ? 'Exit full screen' : 'Enter full screen'"
                    @click="toggleResizeModal"
                >
                  <UiIcon :name="isFullscreen ? 'minimize' : 'scaling'" :size="18" />
                </button>

                <button
                    ref="closeButtonRef"
                    type="button"
                    class="ui-modal__close"
                    aria-label="Close dialog"
                    @click="closeModal"
                >
                  <UiIcon name="x" :size="18" />
                </button>
              </div>
            </div>

            <div class="ui-modal__body flex-1">
              <slot />
            </div>

            <div v-if="$slots.footer" class="ui-modal__footer">
              <slot name="footer" />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
@layer components {
  .ui-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: color-mix(in oklch, var(--color-text) 24%, transparent);
    backdrop-filter: blur(6px);
  }

  .ui-modal-overlay--fullscreen {
    padding: 0;
  }

  .ui-modal-shell {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ui-modal {
    font-family: var(--vf-font-sans);
    width: 100%;
    max-height: min(90dvh, 960px);
    overflow: hidden;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-xl);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
    color: var(--color-text);
    outline: none;
    transition:
        max-width 260ms cubic-bezier(0.16, 1, 0.3, 1),
        max-height 260ms cubic-bezier(0.16, 1, 0.3, 1),
        width 260ms cubic-bezier(0.16, 1, 0.3, 1),
        height 260ms cubic-bezier(0.16, 1, 0.3, 1),
        border-radius 220ms cubic-bezier(0.16, 1, 0.3, 1),
        transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-modal--resizing {
    transform: scale(0.995);
  }

  .ui-modal--sm { max-width: 24rem; }
  .ui-modal--md { max-width: 32rem; }
  .ui-modal--lg { max-width: 42rem; }
  .ui-modal--xl { max-width: 56rem; }

  .ui-modal--fullscreen {
    max-width: 100vw;
    max-height: 100dvh;
    width: 100vw;
    height: 100dvh;
    border-radius: 0;
    border-left: 0;
    border-right: 0;
  }

  .ui-modal__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.25rem 1.25rem 0 1.25rem;
  }

  .ui-modal__heading {
    min-width: 0;
  }

  .ui-modal__actions {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  .ui-modal__title {
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-text);
  }

  .ui-modal__description {
    margin-top: 0.375rem;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .ui-modal__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    flex-shrink: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-text-muted);
    transition:
        background-color var(--transition-ui),
        border-color var(--transition-ui),
        color var(--transition-ui),
        transform var(--transition-ui);
  }

  .ui-modal__close:hover {
    background: var(--color-surface-offset);
    color: var(--color-text);
    cursor: pointer;
  }

  .ui-modal__close:active {
    transform: scale(0.96);
  }

  .ui-modal__body {
    padding: 1.25rem;
    overflow: auto;
    -webkit-overflow-scrolling: touch;
  }

  .ui-modal__footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding: 0 1.25rem 1.25rem 1.25rem;
  }

  .ui-modal-fade-enter-active,
  .ui-modal-fade-leave-active {
    transition: opacity 180ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-modal-fade-enter-active .ui-modal-shell,
  .ui-modal-fade-leave-active .ui-modal-shell {
    transition:
        opacity 220ms cubic-bezier(0.16, 1, 0.3, 1),
        transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-modal-fade-enter-from,
  .ui-modal-fade-leave-to {
    opacity: 0;
  }

  .ui-modal-fade-enter-from .ui-modal-shell,
  .ui-modal-fade-leave-to .ui-modal-shell {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
}
</style>