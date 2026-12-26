<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UiButton from '../base/UiButton.vue'
import UiSelect from '../form/UiSelect.vue'
import UiIcon from '../base/UiIcon.vue'
import {type Primitive} from "../../composables/useSelect";

interface TablePaginationProps {
  pageIndex: number
  pageSize: number
  pageCount: number
  totalRows: number
  canPreviousPage?: boolean
  canNextPage?: boolean
  pageSizeOptions?: number[]
}

const props = withDefaults(defineProps<TablePaginationProps>(), {
  canPreviousPage: false,
  canNextPage: false,
  pageSizeOptions: () => [10, 25, 50, 100],
})

const emit = defineEmits<{
  (e: 'update:pageIndex', value: number): void
  (e: 'update:pageSize', value: number): void
}>()

const goToPageInput = ref(String(props.pageIndex + 1))

const currentPage = computed(() => props.pageIndex + 1)
const startRow = computed(() => {
  if (!props.totalRows) return 0
  return props.pageIndex * props.pageSize + 1
})
const endRow = computed(() => {
  if (!props.totalRows) return 0
  return Math.min((props.pageIndex + 1) * props.pageSize, props.totalRows)
})

const pageSizeOptionsNormalized = computed(() =>
    props.pageSizeOptions.map((value) => ({
      label: `${value} / page`,
      value,
    }))
)

watch(
    () => props.pageIndex,
    () => {
      goToPageInput.value = String(props.pageIndex + 1)
    }
)

function goToFirstPage() {
  if (!props.canPreviousPage) return
  emit('update:pageIndex', 0)
}

function goToPreviousPage() {
  if (!props.canPreviousPage) return
  emit('update:pageIndex', props.pageIndex - 1)
}

function goToNextPage() {
  if (!props.canNextPage) return
  emit('update:pageIndex', props.pageIndex + 1)
}

function goToLastPage() {
  if (!props.canNextPage) return
  emit('update:pageIndex', Math.max(props.pageCount - 1, 0))
}

function commitGoToPage() {
  const raw = Number(goToPageInput.value)

  if (!Number.isFinite(raw)) {
    goToPageInput.value = String(currentPage.value)
    return
  }

  const normalized = Math.min(Math.max(Math.trunc(raw), 1), Math.max(props.pageCount, 1))
  emit('update:pageIndex', normalized - 1)
  goToPageInput.value = String(normalized)
}

function onPageSizeChange(value: Primitive | Primitive[] | null) {
  const nextValue = Number(value)
  if (!Number.isFinite(nextValue)) return
  emit('update:pageSize', nextValue)
}
</script>

<template>
  <div class="ui-table-pagination">
    <div class="ui-table-pagination__summary">
      <span class="ui-table-pagination__text">
        {{ startRow }}-{{ endRow }} of {{ totalRows }}
      </span>
    </div>

    <div class="ui-table-pagination__controls">
      <div class="ui-table-pagination__page-size">
        <UiSelect
            :model-value="pageSize"
            :options="pageSizeOptionsNormalized"
            size="sm"
            @update:modelValue="onPageSizeChange"
        />
      </div>

      <div class="ui-table-pagination__page-jump">
        <span class="ui-table-pagination__label">Page</span>
        <input
            v-model="goToPageInput"
            type="number"
            min="1"
            :max="Math.max(pageCount, 1)"
            class="ui-table-pagination__input"
            @blur="commitGoToPage"
            @keydown.enter.prevent="commitGoToPage"
        >
        <span class="ui-table-pagination__label">of {{ Math.max(pageCount, 1) }}</span>
      </div>

      <div class="ui-table-pagination__nav">
        <UiButton
            variant="ghost"
            size="sm"
            :disabled="!canPreviousPage"
            aria-label="Go to first page"
            @click="goToFirstPage"
        >
          <UiIcon name="chevronsLeft" :size="16" />
        </UiButton>

        <UiButton
            variant="ghost"
            size="sm"
            :disabled="!canPreviousPage"
            aria-label="Go to previous page"
            @click="goToPreviousPage"
        >
          <UiIcon name="chevronLeft" :size="16" />
        </UiButton>

        <UiButton
            variant="ghost"
            size="sm"
            :disabled="!canNextPage"
            aria-label="Go to next page"
            @click="goToNextPage"
        >
          <UiIcon name="chevronRight" :size="16" />
        </UiButton>

        <UiButton
            variant="ghost"
            size="sm"
            :disabled="!canNextPage"
            aria-label="Go to last page"
            @click="goToLastPage"
        >
          <UiIcon name="chevronsRight" :size="16" />
        </UiButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-table-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.25rem;
    border-top: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  .ui-table-pagination__summary {
    min-width: 0;
  }

  .ui-table-pagination__text {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .ui-table-pagination__controls {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .ui-table-pagination__page-size {
    min-width: 9rem;
  }

  .ui-table-pagination__page-jump {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .ui-table-pagination__label {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .ui-table-pagination__input {
    width: 4rem;
    min-height: 2.25rem;
    padding: 0.375rem 0.5rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-text);
    text-align: center;
    font-size: var(--text-sm);
    outline: none;
    transition:
        border-color var(--transition-ui),
        box-shadow var(--transition-ui),
        background-color var(--transition-ui);
  }

  .ui-table-pagination__input:focus-visible {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--color-primary) 15%, transparent);
  }

  .ui-table-pagination__nav {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }

  @media (max-width: 768px) {
    .ui-table-pagination {
      flex-direction: column;
      align-items: stretch;
    }

    .ui-table-pagination__controls {
      justify-content: space-between;
    }
  }
}
</style>