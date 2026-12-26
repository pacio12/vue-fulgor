<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useFloatingPanel } from '../../composables/useFloatingPanel'
import { useOverlay } from '../../composables/useOverlay'
import UiButton from '../base/UiButton.vue'
import UiIcon from '../base/UiIcon.vue'
import UiInput from '../form/UiInput.vue'
import type { DataTableLabels } from './types'

// Internal: opened by the filter button in a table header. It is open while it is mounted.
const props = withDefaults(
  defineProps<{
    title: string
    type?: 'text' | 'select'
    options?: { label: string; value: string }[]
    modelValue: string
    anchor: HTMLElement | null
    labels: DataTableLabels
  }>(),
  { type: 'text', options: () => [] },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'close'): void
}>()

const popoverRef = ref<HTMLElement | null>(null)
const anchorRef = computed(() => props.anchor)
const titleId = `ui-filter-${useId()}`
const text = ref(props.modelValue)

const { floatingStyles } = useFloatingPanel(anchorRef, popoverRef, { open: true })
const { zIndex } = useOverlay({
  open: true,
  container: popoverRef,
  trigger: anchorRef,
  trapFocus: true,
  initialFocus: () =>
    popoverRef.value?.querySelector<HTMLElement>('input') ??
    popoverRef.value?.querySelector<HTMLElement>('[aria-pressed="true"]') ??
    popoverRef.value?.querySelector<HTMLElement>('button') ??
    popoverRef.value,
  onClose: () => emit('close'),
})

function apply(value: string) {
  emit('update:modelValue', value)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div
      ref="popoverRef"
      class="ui-column-filter"
      :style="[floatingStyles, { zIndex }]"
      role="dialog"
      :aria-labelledby="titleId"
      tabindex="-1"
    >
      <p :id="titleId" class="ui-column-filter__title">{{ title }}</p>

      <form v-if="type === 'text'" class="ui-column-filter__form" @submit.prevent="apply(text)">
        <UiInput v-model="text" size="sm" :aria-label="labels.filterValue" :placeholder="labels.filterValue" />
        <div class="ui-column-filter__actions">
          <UiButton v-if="modelValue" variant="ghost" size="sm" @click="apply('')">
            {{ labels.clearFilter }}
          </UiButton>
          <UiButton type="submit" size="sm">{{ labels.applyFilter }}</UiButton>
        </div>
      </form>

      <template v-else>
        <button
          v-for="option in options"
          :key="option.value"
          type="button"
          class="ui-column-filter__option"
          :aria-pressed="modelValue === option.value"
          @click="apply(option.value)"
        >
          {{ option.label }}
          <UiIcon v-if="modelValue === option.value" name="check" :size="16" />
        </button>
        <UiButton v-if="modelValue" class="ui-column-filter__clear" variant="ghost" size="sm" block @click="apply('')">
          {{ labels.clearFilter }}
        </UiButton>
      </template>
    </div>
  </Teleport>
</template>

<style scoped>
@layer components {
  .ui-column-filter {
    width: max-content;
    min-width: 13rem;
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

  .ui-column-filter__title {
    padding: 0.375rem 0.625rem;
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-xs);
    font-weight: var(--vf-font-weight-medium);
  }

  .ui-column-filter__form {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.25rem 0.625rem 0.5rem;
  }

  .ui-column-filter__actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.375rem;
  }

  .ui-column-filter__option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    width: 100%;
    min-height: var(--vf-control-height-md);
    padding: 0.25rem 0.625rem;
    border-radius: var(--vf-radius-sm);
    text-align: left;
    cursor: pointer;
  }

  .ui-column-filter__option:hover { background: var(--vf-color-surface-muted); }

  .ui-column-filter__option:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: calc(-1 * var(--vf-focus-width));
  }

  .ui-column-filter__option[aria-pressed='true'] {
    color: var(--vf-color-primary-text);
    font-weight: var(--vf-font-weight-medium);
  }

  .ui-column-filter .ui-column-filter__clear { margin-top: 0.25rem; }
}
</style>
