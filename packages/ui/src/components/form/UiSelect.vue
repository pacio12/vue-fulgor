<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { autoUpdate, flip, offset, shift, size, useFloating } from '@floating-ui/vue'
import UiIcon from '../base/UiIcon.vue'
import {
  useSelect,
  type InputOption,
  type Primitive,
} from '../../composables/useSelect'

interface Props {
  id?: string
  modelValue?: Primitive | Primitive[] | null
  options: InputOption[]
  label?: string
  placeholder?: string
  hint?: string
  error?: string
  disabled?: boolean
  searchable?: boolean
  multiple?: boolean
  /** Enable server-side search mode. Local filtering is disabled. */
  remote?: boolean
  /** True while the parent is fetching remote results */
  loading?: boolean
  /** Debounce delay in ms for the search:query event (default 300) */
  debounce?: number
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select an option',
  hint: '',
  error: '',
  disabled: false,
  searchable: false,
  multiple: false,
  remote: false,
  loading: false,
  debounce: 300,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: Primitive | Primitive[] | null): void
  /** Emitted (debounced) when the user types in remote mode */
  (e: 'search:query', query: string): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)
const listboxRef = ref<HTMLElement | null>(null)

const generatedId = `ui-select-${Math.random().toString(36).slice(2, 9)}`
const selectId = computed(() => props.id ?? generatedId)
const labelId = computed(() => `${selectId.value}-label`)
const hintId = computed(() => `${selectId.value}-hint`)
const errorId = computed(() => `${selectId.value}-error`)
const listboxId = computed(() => `${selectId.value}-listbox`)
const optionId = (value: Primitive) => `${selectId.value}-option-${encodeURIComponent(String(value))}`
const activeDescendantId = computed(() => {
  const option = flatOptions.value[highlightedIndex.value]
  return option ? optionId(option.value) : undefined
})
const describedBy = computed(() => {
  const ids: string[] = []
  if (props.error) ids.push(errorId.value)
  else if (props.hint) ids.push(hintId.value)
  return ids.length ? ids.join(' ') : undefined
})

const {
  isOpen,
  highlightedIndex,
  searchQuery,
  filteredGroups,
  flatOptions,
  selectedValues,
  selectedOptions,
  isSelected,
  open,
  close,
  moveHighlight,
} = useSelect(
    () => props.options,
    () => props.modelValue,
    () => props.multiple,
    () => props.searchable,
    () => props.remote,
)

// ── Remote search debounce ──────────────────────────────────────────
let debounceTimer: ReturnType<typeof setTimeout> | null = null

function clearDebounceTimer() {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
}

function closeSelect() {
  clearDebounceTimer()
  close()
}

function toggleSelect() {
  if (isOpen.value) closeSelect()
  else open()
}

function onSearchInput(e: Event) {
  const query = (e.target as HTMLInputElement).value
  searchQuery.value = query

  if (!props.remote) return

  clearDebounceTimer()
  debounceTimer = setTimeout(() => {
    debounceTimer = null
    emit('search:query', query)
  }, Math.max(0, props.debounce))
}

function clearSearch() {
  clearDebounceTimer()
  searchQuery.value = ''
  if (props.remote) emit('search:query', '')
}

const displayLabel = computed(() => {
  if (props.multiple) {
    if (!selectedOptions.value.length) return props.placeholder
    return selectedOptions.value.map((item) => item.label).join(', ')
  }

  return selectedOptions.value[0]?.label ?? props.placeholder
})

function selectValue(value: Primitive) {
  const option = flatOptions.value.find((item) => item.value === value)
  if (!option || option.disabled) return

  if (props.multiple) {
    const current = [...selectedValues.value]
    const exists = current.includes(value)
    emit(
        'update:modelValue',
        exists ? current.filter((item) => item !== value) : [...current, value]
    )
    return
  }

  emit('update:modelValue', value)
  closeSelect()
}

function removeTag(value: Primitive) {
  if (!props.multiple) return
  emit(
      'update:modelValue',
      selectedValues.value.filter((item) => item !== value)
  )
}

function onTriggerKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!isOpen.value) open()
      else moveHighlight(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      if (!isOpen.value) open()
      else moveHighlight(-1)
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (!isOpen.value) open()
      else confirmHighlighted()
      break
    case 'Escape':
      closeSelect()
      break
  }
}

function onSearchKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      moveHighlight(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveHighlight(-1)
      break
    case 'Enter':
      event.preventDefault()
      confirmHighlighted()
      break
    case 'Escape':
      event.preventDefault()
      closeSelect()
      triggerRef.value?.focus()
      break
    case 'Tab':
      closeSelect()
      break
  }
}

function onListKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      moveHighlight(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveHighlight(-1)
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      confirmHighlighted()
      break
    case 'Escape':
      event.preventDefault()
      closeSelect()
      triggerRef.value?.focus()
      break
    case 'Tab':
      closeSelect()
      break
  }
}

function confirmHighlighted() {
  if (highlightedIndex.value < 0) return
  const option = flatOptions.value[highlightedIndex.value]
  if (option) selectValue(option.value)
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (
      rootRef.value?.contains(target) ||
      menuRef.value?.contains(target)
  ) return

  closeSelect()
}

const { floatingStyles, update } = useFloating(triggerRef, menuRef, {
  placement: 'bottom-start',
  whileElementsMounted: autoUpdate,
  middleware: [
    offset(8),
    flip(),
    shift({ padding: 8 }),
    size({
      apply({ rects, elements }) {
        Object.assign(elements.floating.style, {
          width: `${rects.reference.width}px`,
          maxHeight: '320px',
        })
      },
      padding: 8,
    }),
  ],
})

watch(isOpen, async (value) => {
  if (value) {
    await nextTick()
    update()

    if (props.searchable) {
      searchRef.value?.focus()
    } else {
      listboxRef.value?.focus()
    }
  }
})

watch(flatOptions, (options) => {
  if (!isOpen.value) return
  highlightedIndex.value = options.findIndex((option) => !option.disabled)
})

watch(
  () => props.remote,
  (remote) => {
    if (!remote) clearDebounceTimer()
  },
)

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
})

onBeforeUnmount(() => {
  clearDebounceTimer()
  document.removeEventListener('mousedown', handleClickOutside)
})
</script>

<template>
  <div ref="rootRef" class="ui-select">
    <label v-if="label" :id="labelId" :for="selectId" class="ui-select__label">{{ label }}</label>

    <button
        ref="triggerRef"
        :id="selectId"
        type="button"
        class="ui-select__trigger"
        :class="{
        'ui-select__trigger--open': isOpen,
        'ui-select__trigger--error': !!error,
        'ui-select__trigger--disabled': disabled
      }"
        :disabled="disabled"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        :aria-controls="isOpen ? listboxId : undefined"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        @click="toggleSelect"
        @keydown="onTriggerKeydown"
    >
      <span
          class="ui-select__value"
          :class="{ 'ui-select__value--placeholder': !selectedValues.length }"
      >
        {{ displayLabel }}
      </span>

      <UiIcon
          name="chevronDown"
          class="ui-select__chevron"
          :class="{ 'ui-select__chevron--open': isOpen }"
          :size="18"
      />
    </button>

    <div v-if="multiple && selectedOptions.length" class="ui-select__tags">
      <button
          v-for="option in selectedOptions"
          :key="option.value"
          type="button"
          class="ui-select__tag"
          :aria-label="`Remove ${option.label}`"
          @click="removeTag(option.value)"
      >
        <span>{{ option.label }}</span>
        <UiIcon name="x" :size="14" />
      </button>
    </div>

    <p v-if="error" :id="errorId" class="ui-select__message ui-select__message--error">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="hintId" class="ui-select__message ui-select__message--hint">
      {{ hint }}
    </p>

    <Teleport to="body">
      <transition name="ui-select-dropdown">
        <div
          v-if="isOpen"
          ref="menuRef"
          :style="floatingStyles"
          class="ui-select__floating"
        >
          <div class="ui-select__menu">
            <div v-if="searchable" class="ui-select__search">
              <UiIcon v-if="!loading" name="search" :size="16" class="ui-select__search-icon" />
              <span v-else class="ui-select__spinner" aria-hidden="true" />
              <input
                  ref="searchRef"
                  :value="searchQuery"
                  type="text"
                  class="ui-select__search-input"
                  placeholder="Search..."
                  :aria-label="`Search ${label || 'options'}`"
                  :aria-controls="listboxId"
                  :aria-activedescendant="activeDescendantId"
                  autocomplete="off"
                  @input="onSearchInput"
                  @keydown="onSearchKeydown"
              />
              <button
                  v-if="searchQuery"
                  type="button"
                  class="ui-select__search-clear"
                  aria-label="Clear search"
                  @click="clearSearch"
              >
                <UiIcon name="x" :size="14" />
              </button>
            </div>

            <div
                ref="listboxRef"
                :id="listboxId"
                class="ui-select__list"
                role="listbox"
                :aria-labelledby="label ? labelId : undefined"
                :aria-label="label ? undefined : 'Options'"
                :aria-multiselectable="multiple ? 'true' : 'false'"
                :aria-busy="loading ? 'true' : 'false'"
                :aria-activedescendant="searchable ? undefined : activeDescendantId"
                :tabindex="searchable ? -1 : 0"
                @keydown="onListKeydown"
            >
              <template
                  v-for="group in filteredGroups"
                  :key="group.label || 'default-group'"
              >
                <div v-if="group.label" class="ui-select__group">
                  {{ group.label }}
                </div>

                <button
                    v-for="option in group.options"
                    :key="option.value"
                    :id="optionId(option.value)"
                    type="button"
                    tabindex="-1"
                    class="ui-select__option"
                    :class="{
                    'ui-select__option--selected': isSelected(option.value),
                    'ui-select__option--disabled': option.disabled,
                    'ui-select__option--highlighted':
                      flatOptions[highlightedIndex]?.value === option.value
                  }"
                    role="option"
                    :aria-selected="isSelected(option.value)"
                    :disabled="option.disabled"
                    @click="selectValue(option.value)"
                    @mouseenter="
                    highlightedIndex = flatOptions.findIndex(
                      (item) => item.value === option.value
                    )
                  "
                >
                  <span>{{ option.label }}</span>
                  <UiIcon v-if="isSelected(option.value)" name="check" :size="16" />
                </button>
              </template>
            </div>
            <div v-if="loading" class="ui-select__empty" role="status" aria-live="polite">
              <span class="ui-select__spinner ui-select__spinner--lg" aria-hidden="true" />
              <span>Loading...</span>
            </div>
            <div v-else-if="!flatOptions.length" class="ui-select__empty" role="status" aria-live="polite">
              No results found
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<style scoped>
@layer components {
  .ui-select {
    font-family: var(--vf-font-sans);
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    min-width: 240px;
  }

  .ui-select__floating {
    font-family: var(--vf-font-sans);
    z-index: 9999;
  }

  .ui-select__label {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .ui-select__trigger {
    width: 100%;
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 0.875rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-text);
    box-shadow: var(--shadow-sm);
    transition: border-color 180ms ease, box-shadow 180ms ease;
  }

  .ui-select__trigger:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  .ui-select__trigger--open {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 14%, transparent);
  }

  .ui-select__trigger--error {
    border-color: var(--color-error, #dc2626);
  }

  .ui-select__trigger--disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .ui-select__value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: left;
    font-size: var(--text-sm);
  }

  .ui-select__value--placeholder {
    color: var(--color-text-muted);
  }

  .ui-select__chevron {
    color: var(--color-text-muted);
    transition: transform 180ms ease;
  }

  .ui-select__chevron--open {
    transform: rotate(180deg);
  }

  .ui-select__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .ui-select__tag {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.35rem 0.625rem;
    border: 1px solid color-mix(in oklch, var(--color-primary) 30%, var(--color-border));
    border-radius: 9999px;
    background: color-mix(in oklch, var(--color-primary) 10%, var(--color-surface));
    color: var(--color-primary);
    font-size: 0.8125rem;
  }

  .ui-select__message {
    font-size: 0.8125rem;
  }

  .ui-select__message--hint {
    color: var(--color-text-muted);
  }

  .ui-select__message--error {
    color: var(--color-error, #dc2626);
  }

  .ui-select__menu {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
  }

  .ui-select__search {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem;
    border-bottom: 1px solid var(--color-border);
    color: var(--color-text-muted);
  }

  .ui-select__search-input {
    width: 100%;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--color-text);
  }

  .ui-select__list {
    max-height: 320px;
    overflow-y: auto;
    padding: 0.375rem;
  }

  .ui-select__group {
    padding: 0.625rem 0.75rem 0.375rem;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  .ui-select__option {
    width: 100%;
    min-height: 40px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.625rem 0.75rem;
    border: 0;
    border-radius: calc(var(--radius-lg) - 6px);
    background: transparent;
    color: var(--color-text);
    text-align: left;
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease;
  }

  .ui-select__option--highlighted {
    background: color-mix(in oklch, var(--color-primary) 10%, transparent);
  }

  .ui-select__option--selected {
    color: var(--color-primary);
    font-weight: 600;
  }

  .ui-select__option--disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .ui-select__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.875rem;
    text-align: center;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .ui-select__search-icon {
    flex-shrink: 0;
  }

  .ui-select__search-clear {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-text-muted);
    border-radius: var(--radius-sm);
    padding: 2px;
    transition: color 150ms ease, background-color 150ms ease;
  }
  .ui-select__search-clear:hover {
    color: var(--color-text);
    background: var(--color-surface-offset);
  }

  .ui-select__spinner {
    display: inline-block;
    width: 14px;
    height: 14px;
    border: 1.5px solid var(--color-border);
    border-top-color: var(--color-primary);
    border-radius: 50%;
    animation: ui-select-spin 0.65s linear infinite;
    flex-shrink: 0;
  }

  .ui-select__spinner--lg {
    width: 18px;
    height: 18px;
  }

  @keyframes ui-select-spin {
    to { transform: rotate(360deg); }
  }

  .ui-select-dropdown-enter-active,
  .ui-select-dropdown-leave-active {
    transition: opacity 160ms ease;
  }

  .ui-select-dropdown-enter-from,
  .ui-select-dropdown-leave-to {
    opacity: 0;
  }

  @media (max-width: 768px) {
    .ui-select__search-input {
      font-size: 16px;
    }
  }
}
</style>