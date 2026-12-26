<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { useField } from '../../composables/useField'
import { useFloatingPanel } from '../../composables/useFloatingPanel'
import { useOverlay } from '../../composables/useOverlay'
import { useSelect, type InputOption, type Primitive } from '../../composables/useSelect'
import { isPrintableKey, useTypeahead } from '../../composables/useTypeahead'
import UiIcon from '../base/UiIcon.vue'
import UiFieldMessage from './UiFieldMessage.vue'

export interface SelectLabels {
  search: string
  clearSearch: string
  loading: string
  empty: string
  options: string
  remove: (label: string) => string
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    id?: string
    modelValue?: Primitive | Primitive[] | null
    options: InputOption[]
    label?: string
    placeholder?: string
    hint?: string
    error?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    searchable?: boolean
    multiple?: boolean
    /** Enable server-side search mode. Local filtering is disabled. */
    remote?: boolean
    /** True while the parent is fetching remote results */
    loading?: boolean
    /** Debounce delay in ms for the search:query event (default 300) */
    debounce?: number
    /** Texts to replace, for example to translate them. */
    labels?: Partial<SelectLabels>
  }>(),
  {
    placeholder: 'Select an option',
    size: 'md',
    debounce: 300,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Primitive | Primitive[] | null): void
  /** Emitted (debounced) when the user types in remote mode */
  (e: 'search:query', query: string): void
}>()

const texts = computed<SelectLabels>(() => ({
  search: 'Search',
  clearSearch: 'Clear search',
  loading: 'Loading…',
  empty: 'No results found',
  options: 'Options',
  remove: (label) => `Remove ${label}`,
  ...props.labels,
}))

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)
const listRef = ref<HTMLElement | null>(null)

const { id, messageId, message, rootAttrs, controlAttrs } = useField(props)
const labelId = computed(() => `${id.value}-label`)
const listboxId = computed(() => `${id.value}-listbox`)
const optionId = (index: number) => `${id.value}-option-${index}`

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

/** The groups to show, with the position of their first option in the whole list. */
const indexedGroups = computed(() => {
  let start = 0
  return filteredGroups.value.map((group) => {
    const indexed = { label: group.label, options: group.options, start }
    start += group.options.length
    return indexed
  })
})

const activeOptionId = computed(() =>
  isOpen.value && highlightedIndex.value >= 0 ? optionId(highlightedIndex.value) : undefined,
)

const listName = computed(() =>
  props.label
    ? { 'aria-labelledby': labelId.value }
    : { 'aria-label': (controlAttrs.value as Record<string, string>)['aria-label'] ?? texts.value.options },
)

const displayLabel = computed(() =>
  selectedOptions.value.length
    ? selectedOptions.value.map((option) => option.label).join(', ')
    : props.placeholder,
)

// ── Opening and closing ───────────────────────────────────────────────
const { floatingStyles } = useFloatingPanel(triggerRef, panelRef, { open: isOpen, matchWidth: true })

const { zIndex } = useOverlay({
  open: isOpen,
  container: panelRef,
  trigger: triggerRef,
  onClose: closeSelect,
  // Without a search field the trigger keeps the focus. Safari does not focus clicked buttons.
  initialFocus: () => {
    scrollToHighlighted()
    return searchRef.value ?? triggerRef.value
  },
})

function openSelect() {
  if (!props.disabled) open()
}

function closeSelect() {
  clearDebounceTimer()
  // The search field is empty the next time: ask for the whole list again.
  if (props.remote && searchQuery.value) emit('search:query', '')
  close()
}

function toggleSelect() {
  if (isOpen.value) closeSelect()
  else openSelect()
}

async function scrollToHighlighted() {
  await nextTick()
  listRef.value
    ?.querySelector('[data-highlighted]')
    ?.scrollIntoView?.({ block: 'nearest' })
}

// ── Remote search ─────────────────────────────────────────────────────
let debounceTimer: ReturnType<typeof setTimeout> | undefined

function clearDebounceTimer() {
  clearTimeout(debounceTimer)
}

function onSearchInput(event: Event) {
  const query = (event.target as HTMLInputElement).value
  searchQuery.value = query
  if (!props.remote) return

  clearDebounceTimer()
  debounceTimer = setTimeout(() => emit('search:query', query), Math.max(0, props.debounce))
}

function clearSearch() {
  clearDebounceTimer()
  searchQuery.value = ''
  if (props.remote) emit('search:query', '')
  searchRef.value?.focus()
}

onBeforeUnmount(clearDebounceTimer)

// ── Choosing ──────────────────────────────────────────────────────────
function selectIndex(index: number) {
  const option = flatOptions.value[index]
  if (!option || option.disabled) return

  if (props.multiple) {
    const current = selectedValues.value
    emit(
      'update:modelValue',
      current.includes(option.value)
        ? current.filter((value) => value !== option.value)
        : [...current, option.value],
    )
    return
  }

  emit('update:modelValue', option.value)
  closeSelect()
}

function removeValue(value: Primitive) {
  emit('update:modelValue', selectedValues.value.filter((item) => item !== value))
  // Its button is about to disappear.
  triggerRef.value?.focus()
}

// ── Keyboard ──────────────────────────────────────────────────────────
const typeahead = useTypeahead(() => flatOptions.value)

function highlight(to: Parameters<typeof moveHighlight>[0]) {
  moveHighlight(to)
  scrollToHighlighted()
}

/** Keys that work both on the trigger and in the search field. */
function onListKey(event: KeyboardEvent) {
  // The keys belong to the input method, for instance while writing Japanese.
  if (event.isComposing) return
  switch (event.key) {
    case 'ArrowDown':
      highlight(1)
      break
    case 'ArrowUp':
      highlight(-1)
      break
    case 'Enter':
      selectIndex(highlightedIndex.value)
      break
    case 'Tab':
      // The panel is at the end of the page: continue from the trigger.
      triggerRef.value?.focus()
      closeSelect()
      return
    default:
      return
  }
  event.preventDefault()
}

function onTriggerKeydown(event: KeyboardEvent) {
  const isTypingSpace = event.key === ' ' && typeahead.isTyping()

  if (!props.searchable && isPrintableKey(event) && (event.key !== ' ' || isTypingSpace)) {
    event.preventDefault()
    if (!isOpen.value) openSelect()
    const index = typeahead.search(event.key, highlightedIndex.value)
    if (index >= 0) {
      highlightedIndex.value = index
      scrollToHighlighted()
    }
    return
  }

  if (!isOpen.value) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) return
    event.preventDefault()
    openSelect()
    if (event.key === 'Home') highlight('first')
    if (event.key === 'End') highlight('last')
    return
  }

  if (event.key === ' ' || event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    if (event.key === ' ') selectIndex(highlightedIndex.value)
    else highlight(event.key === 'Home' ? 'first' : 'last')
    return
  }

  onListKey(event)
}

/** Clicks in the panel must not take the focus away from the trigger or the search field. */
function onPanelMousedown(event: MouseEvent) {
  if (event.target !== searchRef.value) event.preventDefault()
}

defineExpose({
  focus: () => triggerRef.value?.focus(),
})
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="ui-field ui-select"
    :class="[`ui-field--${size}`, { 'ui-field--error': error, 'ui-field--disabled': disabled }]"
  >
    <!-- Like a native select, a click on the label only moves the focus. -->
    <label
      v-if="label"
      :id="labelId"
      :for="id"
      class="ui-field__label"
      @click.prevent="triggerRef?.focus()"
    >
      {{ label }}
    </label>

    <!-- The browser announces the text of a combobox as its value. -->
    <button
      :id="id"
      ref="triggerRef"
      type="button"
      role="combobox"
      class="ui-field__box ui-select__trigger"
      :disabled="disabled"
      :aria-labelledby="label ? labelId : undefined"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? listboxId : undefined"
      :aria-activedescendant="searchable ? undefined : activeOptionId"
      v-bind="controlAttrs"
      @click="toggleSelect"
      @keydown="onTriggerKeydown"
    >
      <span
        class="ui-select__value"
        :class="{ 'ui-select__value--placeholder': !selectedOptions.length }"
      >
        {{ displayLabel }}
      </span>
      <UiIcon
        name="chevronDown"
        class="ui-select__chevron"
        :class="{ 'ui-select__chevron--open': isOpen }"
        :size="16"
      />
    </button>

    <div v-if="multiple && selectedOptions.length" class="ui-select__tags">
      <button
        v-for="option in selectedOptions"
        :key="option.value"
        type="button"
        class="ui-select__tag"
        :disabled="disabled"
        :aria-label="texts.remove(option.label)"
        @click="removeValue(option.value)"
      >
        {{ option.label }}
        <UiIcon name="x" :size="14" />
      </button>
    </div>

    <UiFieldMessage :id="messageId" :message="message" />

    <Teleport to="body">
      <Transition name="ui-select-panel">
        <div
          v-if="isOpen"
          ref="panelRef"
          class="ui-select__panel"
          :style="[floatingStyles, { zIndex }]"
          @mousedown="onPanelMousedown"
        >
          <div v-if="searchable" class="ui-select__search">
            <span v-if="loading" class="ui-select__spinner" aria-hidden="true" />
            <UiIcon v-else name="search" :size="16" />
            <input
              ref="searchRef"
              :value="searchQuery"
              type="text"
              role="combobox"
              class="ui-field__native ui-select__search-input"
              :placeholder="texts.search"
              :aria-label="label ? `${texts.search}: ${label}` : texts.search"
              aria-autocomplete="list"
              aria-expanded="true"
              :aria-controls="listboxId"
              :aria-activedescendant="activeOptionId"
              autocomplete="off"
              @input="onSearchInput"
              @keydown="onListKey"
            />
            <button
              v-if="searchQuery"
              type="button"
              tabindex="-1"
              class="ui-select__clear"
              :aria-label="texts.clearSearch"
              @click="clearSearch"
            >
              <UiIcon name="x" :size="14" />
            </button>
          </div>

          <div
            v-show="flatOptions.length"
            :id="listboxId"
            ref="listRef"
            class="ui-select__list"
            role="listbox"
            tabindex="-1"
            v-bind="listName"
            :aria-multiselectable="multiple || undefined"
            :aria-busy="loading || undefined"
          >
            <div
              v-for="group in indexedGroups"
              :key="`${group.label}-${group.start}`"
              :role="group.label ? 'group' : 'presentation'"
              :aria-label="group.label || undefined"
            >
              <div v-if="group.label" class="ui-select__group" aria-hidden="true">
                {{ group.label }}
              </div>

              <div
                v-for="(option, index) in group.options"
                :id="optionId(group.start + index)"
                :key="option.value"
                role="option"
                class="ui-select__option"
                :class="{ 'ui-select__option--selected': isSelected(option.value) }"
                :data-highlighted="highlightedIndex === group.start + index ? '' : undefined"
                :aria-selected="isSelected(option.value)"
                :aria-disabled="option.disabled || undefined"
                @click="selectIndex(group.start + index)"
                @mousemove="!option.disabled && (highlightedIndex = group.start + index)"
              >
                {{ option.label }}
                <UiIcon v-if="isSelected(option.value)" name="check" :size="16" />
              </div>
            </div>
          </div>

          <div class="ui-select__status" role="status">
            <template v-if="loading">{{ texts.loading }}</template>
            <template v-else-if="!flatOptions.length">{{ texts.empty }}</template>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
@layer components {
  /* In a row, keeps the width from following the chosen option */
  .ui-select { min-width: 10rem; }

  .ui-select__trigger {
    justify-content: space-between;
    gap: 0.5rem;
    padding-inline: 0.75rem;
    text-align: left;
    cursor: pointer;
  }

  .ui-select__value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ui-select__value--placeholder { color: var(--vf-color-text-muted); }

  .ui-select__chevron {
    color: var(--vf-color-text-muted);
    transition: rotate var(--vf-duration-fast) var(--vf-ease);
  }

  .ui-select__chevron--open { rotate: 180deg; }

  .ui-select__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .ui-select__tag {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    min-height: 1.5rem;
    padding: 0.125rem 0.375rem 0.125rem 0.625rem;
    border-radius: var(--vf-radius-full);
    background: var(--vf-color-primary-soft);
    color: var(--vf-color-primary-text);
    font-size: var(--vf-text-xs);
    font-weight: var(--vf-font-weight-medium);
    cursor: pointer;
  }

  .ui-select__tag:disabled { opacity: 0.5; cursor: not-allowed; }

  .ui-select__tag:focus-visible,
  .ui-select__clear:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: var(--vf-focus-offset);
  }

  .ui-select__panel {
    display: flex;
    flex-direction: column;
    max-height: min(20rem, var(--vf-panel-max-height, 20rem));
    overflow: hidden;
    border: 1px solid var(--vf-color-border);
    border-radius: var(--vf-radius-md);
    background: var(--vf-color-surface);
    box-shadow: var(--vf-shadow-overlay);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
    font-size: var(--vf-text-md);
  }

  .ui-select__search {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 0.5rem;
    min-height: var(--vf-control-height-md);
    padding-inline: 0.75rem;
    border-bottom: 1px solid var(--vf-color-border);
    color: var(--vf-color-text-muted);
  }

  .ui-select__search:focus-within { box-shadow: inset 0 -2px var(--vf-color-focus); }

  .ui-select__search-input {
    min-height: var(--vf-control-height-md);
    color: var(--vf-color-text);
  }

  .ui-select__clear {
    display: inline-flex;
    flex-shrink: 0;
    padding: 0.3125rem;
    border-radius: var(--vf-radius-sm);
    cursor: pointer;
  }

  .ui-select__clear:hover { background: var(--vf-color-surface-muted); color: var(--vf-color-text); }

  .ui-select__list {
    min-height: 0;
    padding: 0.25rem;
    overflow-y: auto;
    outline: none;
  }

  .ui-select__group {
    padding: 0.5rem 0.625rem 0.25rem;
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-xs);
    font-weight: var(--vf-font-weight-medium);
  }

  .ui-select__option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    min-height: var(--vf-control-height-md);
    padding: 0.25rem 0.625rem;
    border-radius: var(--vf-radius-sm);
    cursor: pointer;
  }

  .ui-select__option--selected {
    color: var(--vf-color-primary-text);
    font-weight: var(--vf-font-weight-medium);
  }

  .ui-select__option[data-highlighted] {
    background: var(--vf-color-surface-muted);
    /* Backgrounds disappear with forced colors */
    outline: 1px solid transparent;
    outline-offset: -1px;
  }

  .ui-select__option[aria-disabled='true'] { opacity: 0.5; cursor: not-allowed; }

  .ui-select__status {
    color: var(--vf-color-text-muted);
    text-align: center;
  }

  .ui-select__status:not(:empty) { padding: 0.75rem; }

  .ui-select__spinner {
    flex-shrink: 0;
    width: 1rem;
    height: 1rem;
    border: 2px solid var(--vf-color-border-control);
    border-top-color: transparent;
    border-radius: var(--vf-radius-full);
    animation: ui-select-spin 0.7s linear infinite;
  }

  @keyframes ui-select-spin {
    to { transform: rotate(360deg); }
  }

  .ui-select-panel-enter-active,
  .ui-select-panel-leave-active { transition: opacity var(--vf-duration-fast) var(--vf-ease); }

  .ui-select-panel-enter-from,
  .ui-select-panel-leave-to { opacity: 0; }
}
</style>
