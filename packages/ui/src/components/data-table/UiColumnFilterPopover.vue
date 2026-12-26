<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import UiIcon from '../base/UiIcon.vue'
import { type FilterOption } from './base-table.types.js'



interface Props {
  columnId: string
  filterType?: 'text' | 'select'
  filterOptions?: FilterOption[]
  modelValue?: string
  anchorEl?: HTMLElement | null
}

const props = withDefaults(defineProps<Props>(), {
  filterType: 'text',
  filterOptions: () => [],
  modelValue: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'close'): void
}>()

const popoverRef = ref<HTMLDivElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const localValue = ref(props.modelValue)

watch(() => props.modelValue, (v) => {
  localValue.value = v ?? ''
})

// Position the popover below the header cell.
watch(() => props.anchorEl, async (el) => {
  if (!el || !popoverRef.value) return
  await nextTick()
  const rect = el.getBoundingClientRect()
  const scrollTop = window.scrollY
  const scrollLeft = window.scrollX
  popoverRef.value.style.top = `${rect.bottom + scrollTop + 4}px`
  popoverRef.value.style.left = `${rect.left + scrollLeft}px`
}, { immediate: true })

watch(popoverRef, async (el) => {
  if (!el || !props.anchorEl) return
  await nextTick()
  const rect = props.anchorEl.getBoundingClientRect()
  const scrollTop = window.scrollY
  const scrollLeft = window.scrollX
  el.style.top = `${rect.bottom + scrollTop + 4}px`
  el.style.left = `${rect.left + scrollLeft}px`
  if (props.filterType === 'text' && inputRef.value) {
    inputRef.value.focus()
  }
})

function applyFilter() {
  emit('update:modelValue', localValue.value)
  if (props.filterType === 'select') emit('close')
}

function clearFilter() {
  localValue.value = ''
  emit('update:modelValue', '')
  emit('close')
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') applyFilter()
  if (e.key === 'Escape') emit('close')
}

function onClickOutside(e: MouseEvent) {
  if (!popoverRef.value) return
  if (!popoverRef.value.contains(e.target as Node) && e.target !== props.anchorEl && !props.anchorEl?.contains(e.target as Node)) {
    emit('close')
  }
}

// Attach/detach click-outside listener
watch(popoverRef, (el) => {
  if (el) {
    setTimeout(() => document.addEventListener('click', onClickOutside), 0)
  } else {
    document.removeEventListener('click', onClickOutside)
  }
})
</script>

<template>
  <Teleport to="body">
    <div ref="popoverRef" class="ui-col-filter" role="dialog" aria-label="Filter column">
      <div class="ui-col-filter__header">
        <span class="ui-col-filter__title">Filter</span>
        <button class="ui-col-filter__close" @click="$emit('close')" aria-label="Close">
          <UiIcon name="x" :size="14" />
        </button>
      </div>

      <!-- Text filter -->
      <div v-if="filterType === 'text'" class="ui-col-filter__body">
        <input
          ref="inputRef"
          v-model="localValue"
          class="ui-col-filter__input"
          type="text"
          placeholder="Value..."
          @keydown="onKeydown"
        />
        <div class="ui-col-filter__actions">
          <button class="ui-col-filter__btn ui-col-filter__btn--ghost" @click="clearFilter">
            Clear
          </button>
          <button class="ui-col-filter__btn ui-col-filter__btn--primary" @click="applyFilter">
            Apply
          </button>
        </div>
      </div>

      <!-- Select filter -->
      <div v-else-if="filterType === 'select'" class="ui-col-filter__body ui-col-filter__body--select">
        <button
          v-for="opt in filterOptions"
          :key="opt.value"
          class="ui-col-filter__option"
          :class="{ 'ui-col-filter__option--active': localValue === opt.value }"
          @click="localValue = opt.value; applyFilter()"
        >
          <span>{{ opt.label }}</span>
          <UiIcon v-if="localValue === opt.value" name="check" :size="13" />
        </button>
        <div class="ui-col-filter__sep" />
        <button class="ui-col-filter__option ui-col-filter__option--clear" @click="clearFilter">
          <UiIcon name="x" :size="13" />
          <span>Remove filter</span>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
@layer components {
  .ui-col-filter {
    font-family: var(--vf-font-sans);
    position: absolute;
    z-index: 100;
    min-width: 200px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
  }

  .ui-col-filter__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid var(--color-border);
  }

  .ui-col-filter__title {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .ui-col-filter__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: var(--radius-sm);
    color: var(--color-text-muted);
    cursor: pointer;
    transition: background-color var(--transition-ui), color var(--transition-ui);
  }
  .ui-col-filter__close:hover {
    background: var(--color-surface-offset);
    color: var(--color-text);
  }

  .ui-col-filter__body {
    padding: 0.625rem 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .ui-col-filter__body--select {
    padding: 0.375rem;
    gap: 1px;
  }

  .ui-col-filter__input {
    width: 100%;
    padding: 0.4rem 0.6rem;
    font-size: var(--text-sm);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-bg-input);
    color: var(--color-text);
    outline: none;
    transition: border-color var(--transition-ui), box-shadow var(--transition-ui);
  }
  .ui-col-filter__input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 15%, transparent);
  }
  .ui-col-filter__input::placeholder {
    color: var(--color-text-muted);
  }

  .ui-col-filter__actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.375rem;
  }

  .ui-col-filter__btn {
    display: inline-flex;
    align-items: center;
    padding: 0.3rem 0.65rem;
    font-size: var(--text-xs);
    font-weight: 500;
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: background-color var(--transition-ui), color var(--transition-ui);
  }

  .ui-col-filter__btn--ghost {
    color: var(--color-text-muted);
    background: transparent;
  }
  .ui-col-filter__btn--ghost:hover {
    background: var(--color-surface-offset);
    color: var(--color-text);
  }

  .ui-col-filter__btn--primary {
    background: var(--color-primary);
    color: var(--color-primary-fg);
  }
  .ui-col-filter__btn--primary:hover {
    background: var(--color-primary-hover);
  }

  .ui-col-filter__option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    width: 100%;
    padding: 0.45rem 0.625rem;
    font-size: var(--text-sm);
    border-radius: var(--radius-md);
    color: var(--color-text);
    cursor: pointer;
    transition: background-color var(--transition-ui);
    text-align: left;
  }
  .ui-col-filter__option:hover {
    background: var(--color-surface-offset);
  }
  .ui-col-filter__option--active {
    background: var(--color-primary-light);
    color: var(--color-primary);
  }
  .ui-col-filter__option--active:hover {
    background: color-mix(in oklch, var(--color-primary-light) 85%, var(--color-primary));
  }

  .ui-col-filter__sep {
    height: 1px;
    background: var(--color-border);
    margin: 0.25rem 0;
  }

  .ui-col-filter__option--clear {
    color: var(--color-text-muted);
    gap: 0.375rem;
  }
  .ui-col-filter__option--clear:hover {
    color: var(--color-error);
    background: var(--color-error-light);
  }
}
</style>