<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useAttrs, watch } from 'vue'
import UiIcon from '../base/UiIcon.vue'

defineOptions({
  inheritAttrs: false,
})

interface UiTextareaProps {
  id?: string
  label?: string
  modelValue?: string
  hint?: string
  error?: string
  rows?: number
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
  autosize?: boolean
  maxLength?: number
  showCounter?: boolean
}

const props = withDefaults(defineProps<UiTextareaProps>(), {
  rows: 4,
  resize: 'vertical',
  autosize: false,
  showCounter: false,
})

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const generatedId = `ui-textarea-${Math.random().toString(36).slice(2, 9)}`
const textareaId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${textareaId.value}-hint`)
const errorId = computed(() => `${textareaId.value}-error`)
const counterId = computed(() => `${textareaId.value}-counter`)

const currentLength = computed(() => model.value?.length ?? 0)
const hasCounter = computed(() => props.showCounter || !!props.maxLength)

const describedBy = computed(() => {
  const ids: string[] = []

  if (props.hint && !props.error) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  if (hasCounter.value) ids.push(counterId.value)

  return ids.length ? ids.join(' ') : undefined
})

function resizeTextarea() {
  if (!props.autosize || !textareaRef.value) return

  const el = textareaRef.value
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

watch(model, async () => {
  if (!props.autosize) return
  await nextTick()
  resizeTextarea()
})

watch(
    () => props.autosize,
    async (enabled) => {
      if (!enabled || !textareaRef.value) return
      await nextTick()
      resizeTextarea()
    }
)

onMounted(async () => {
  if (!props.autosize) return
  await nextTick()
  resizeTextarea()
})
</script>

<template>
  <div class="ui-textarea-wrap" :class="{ 'ui-textarea-wrap--error': error }">
    <div class="ui-textarea-label-row" v-if="label || hasCounter">
      <label v-if="label" :for="textareaId" class="ui-label">
        {{ label }}
      </label>

      <p
          v-if="hasCounter"
          :id="counterId"
          class="ui-counter"
          :class="{ 'ui-counter--limit': maxLength && currentLength >= maxLength }"
      >
        <template v-if="maxLength">
          {{ currentLength }}/{{ maxLength }}
        </template>
        <template v-else>
          {{ currentLength }} caratteri
        </template>
      </p>
    </div>

    <div class="ui-textarea-inner" :class="{ 'ui-textarea-inner--limit': maxLength && currentLength >= maxLength}">
      <textarea
          :id="textareaId"
          ref="textareaRef"
          v-model="model"
          class="ui-textarea"
          :rows="rows"
          :maxlength="maxLength"
          :aria-invalid="error ? 'true' : undefined"
          :aria-describedby="describedBy"
          :style="{ resize: autosize ? 'none' : resize }"
          v-bind="attrs"
      />
    </div>

    <p
        v-if="hint && !error"
        :id="hintId"
        class="ui-hint"
    >
      {{ hint }}
    </p>

    <div v-if="error" :id="errorId" class="ui-error-wrap">
      <UiIcon name="circleAlert" :size="18" class="ui-error-icon" />
      <p class="ui-error">{{ error }}</p>
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-textarea-wrap {
    font-family: var(--vf-font-sans);
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .ui-textarea-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .ui-label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .ui-counter {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .ui-counter--limit {
    color: var(--color-warning);
    font-weight: 600;
  }

  .ui-textarea-inner {
    display: flex;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-bg-input);
    transition:
        border-color var(--transition-ui),
        box-shadow var(--transition-ui),
        background-color var(--transition-ui);
    overflow: hidden;
  }

  .ui-textarea-inner--limit {
    border-color: var(--color-warning) !important;
    background: var(--color-warning-light) !important;
  }

  .ui-textarea-inner:focus-within {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 15%, transparent);
  }

  .ui-textarea-wrap--error .ui-textarea-inner {
    border-color: var(--color-error);
  }

  .ui-textarea-wrap--error .ui-textarea-inner:focus-within {
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-error) 15%, transparent);
  }

  .ui-textarea {
    width: 100%;
    min-width: 0;
    padding: 0.75rem 0.875rem;
    font-size: var(--text-sm);
    line-height: 1.5;
    background: none;
    border: none;
    outline: none;
    color: var(--color-text);
    font-family: inherit;
  }

  .ui-textarea::placeholder {
    color: var(--color-text-muted);
  }

  .ui-hint {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .ui-error-wrap {
    display: flex;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .ui-error-icon {
    margin-top: 1px;
    color: var(--color-error);
    flex-shrink: 0;
  }

  .ui-error {
    font-size: var(--text-xs);
    color: var(--color-error);
  }

  @media (max-width: 768px) {
    .ui-textarea {
      font-size: 16px;
    }
  }
}
</style>