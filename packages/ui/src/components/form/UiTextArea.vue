<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useField } from '../../composables/useField'
import UiFieldMessage from './UiFieldMessage.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    hint?: string
    error?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    rows?: number
    resize?: 'none' | 'vertical' | 'horizontal' | 'both'
    autosize?: boolean
    maxLength?: number
    showCounter?: boolean
    /** Text of the counter, for example to translate it. */
    counterText?: (length: number, maxLength?: number) => string
  }>(),
  {
    size: 'md',
    rows: 4,
    resize: 'vertical',
    counterText: (length: number, maxLength?: number) =>
      maxLength ? `${length}/${maxLength}` : `${length} characters`,
  },
)

const model = defineModel<string>({ default: '' })
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const currentLength = computed(() => model.value?.length ?? 0)
const hasCounter = computed(() => props.showCounter || !!props.maxLength)
const isFull = computed(() => !!props.maxLength && currentLength.value >= props.maxLength)

const { id, messageId, message, rootAttrs, controlAttrs } = useField(props, () =>
  hasCounter.value ? counterId.value : undefined,
)
const counterId = computed(() => `${id.value}-counter`)

function fitHeight() {
  const element = textareaRef.value
  if (!element) return
  element.style.height = ''
  // There is nothing to measure while it is hidden, for instance in a closed tab.
  if (!props.autosize || !element.scrollHeight) return
  const borders = element.offsetHeight - element.clientHeight
  element.style.height = `${element.scrollHeight + borders}px`
}

// The lines also wrap differently when the width changes, or when it is shown.
let observer: ResizeObserver | undefined
let width = 0

onMounted(() => {
  fitHeight()
  if (typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return
    width = entry.contentRect.width
    fitHeight()
  })
  observer.observe(textareaRef.value!)
})
onBeforeUnmount(() => observer?.disconnect())

watch([model, () => props.autosize], async () => {
  await nextTick()
  fitHeight()
})

defineExpose({
  focus: () => textareaRef.value?.focus(),
})
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="ui-field"
    :class="[`ui-field--${size}`, { 'ui-field--error': error, 'ui-field--disabled': disabled }]"
  >
    <div v-if="label || hasCounter" class="ui-textarea__header">
      <label v-if="label" :for="id" class="ui-field__label">{{ label }}</label>

      <span
        v-if="hasCounter"
        :id="counterId"
        class="ui-textarea__counter"
        :class="{ 'ui-textarea__counter--full': isFull }"
      >
        {{ counterText(currentLength, maxLength) }}
      </span>
    </div>

    <div class="ui-field__box ui-textarea__box" :style="{ resize: autosize ? 'none' : resize }">
      <textarea
        :id="id"
        ref="textareaRef"
        v-model="model"
        class="ui-field__native ui-textarea__native"
        :rows="rows"
        :maxlength="maxLength"
        :disabled="disabled"
        v-bind="controlAttrs"
      />
    </div>

    <UiFieldMessage :id="messageId" :message="message" />
  </div>
</template>

<style scoped>
@layer components {
  .ui-textarea__header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .ui-textarea__counter {
    margin-left: auto;
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .ui-textarea__counter--full {
    color: var(--vf-color-warning-text);
    font-weight: var(--vf-font-weight-semibold);
  }

  /* The box is resized, not the textarea: the border follows in both directions. */
  .ui-textarea__box {
    align-items: stretch;
    max-width: 100%;
    overflow: hidden;
  }

  .ui-textarea__native {
    display: block;
    resize: none;
    padding: 0.4375rem 0.75rem;
    border-radius: inherit;
    line-height: 1.5;
  }
}
</style>
