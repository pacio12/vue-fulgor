<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UiButton from '../base/UiButton.vue'
import UiInput from '../form/UiInput.vue'
import UiSelect from '../form/UiSelect.vue'
import type { DataTableLabels } from './types'

const props = defineProps<{
  pageIndex: number
  pageSize: number
  pageCount: number
  /** Rows shown in this page. */
  rowsInPage: number
  /** Undefined when it is not known. */
  totalRows?: number
  pageSizeOptions: number[]
  labels: DataTableLabels
}>()

const emit = defineEmits<{
  (e: 'update:pageIndex', value: number): void
  (e: 'update:pageSize', value: number): void
}>()

const lastPage = computed(() => Math.max(props.pageCount, 1))
const firstRow = computed(() => (props.rowsInPage ? props.pageIndex * props.pageSize + 1 : 0))
const lastRow = computed(() => (props.rowsInPage ? firstRow.value + props.rowsInPage - 1 : 0))

const sizeOptions = computed(() =>
  // The current size may come from outside the list.
  [...new Set([...props.pageSizeOptions, props.pageSize])]
    .sort((a, b) => a - b)
    .map((value) => ({ label: props.labels.pageSizeOption(value), value })),
)

const pageInput = ref<string | number>(props.pageIndex + 1)
watch(
  () => props.pageIndex,
  (index) => {
    pageInput.value = index + 1
  },
)

function goToPage() {
  const page = Math.trunc(Number(pageInput.value))
  const valid = page ? Math.min(Math.max(page, 1), lastPage.value) : props.pageIndex + 1
  pageInput.value = valid
  if (valid !== props.pageIndex + 1) emit('update:pageIndex', valid - 1)
}
</script>

<template>
  <div class="ui-table-pagination">
    <span role="status">{{ labels.range(firstRow, lastRow, totalRows) }}</span>

    <div class="ui-table-pagination__controls">
      <UiSelect
        class="ui-table-pagination__size"
        :model-value="pageSize"
        :options="sizeOptions"
        :aria-label="labels.pageSize"
        @update:model-value="emit('update:pageSize', Number($event))"
      />

      <div class="ui-table-pagination__jump">
        <span aria-hidden="true">{{ labels.page }}</span>
        <UiInput
          v-model="pageInput"
          class="ui-table-pagination__page"
          type="number"
          min="1"
          :max="lastPage"
          :aria-label="labels.page"
          @blur="goToPage"
          @keydown.enter.prevent="goToPage"
        />
        <span>{{ labels.pageCount(lastPage) }}</span>
      </div>

      <div class="ui-table-pagination__buttons">
        <UiButton
          variant="ghost"
          icon="chevronsLeft"
          :disabled="pageIndex <= 0"
          :aria-label="labels.firstPage"
          @click="emit('update:pageIndex', 0)"
        />
        <UiButton
          variant="ghost"
          icon="chevronLeft"
          :disabled="pageIndex <= 0"
          :aria-label="labels.previousPage"
          @click="emit('update:pageIndex', pageIndex - 1)"
        />
        <UiButton
          variant="ghost"
          icon="chevronRight"
          :disabled="pageIndex + 1 >= lastPage"
          :aria-label="labels.nextPage"
          @click="emit('update:pageIndex', pageIndex + 1)"
        />
        <UiButton
          variant="ghost"
          icon="chevronsRight"
          :disabled="pageIndex + 1 >= lastPage"
          :aria-label="labels.lastPage"
          @click="emit('update:pageIndex', lastPage - 1)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-table-pagination,
  .ui-table-pagination__controls,
  .ui-table-pagination__jump,
  .ui-table-pagination__buttons {
    display: flex;
    align-items: center;
  }

  .ui-table-pagination {
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    padding: 0.75rem 1rem;
    border-top: 1px solid var(--vf-color-border);
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-sm);
    font-variant-numeric: tabular-nums;
  }

  .ui-table-pagination__controls {
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
  }

  .ui-table-pagination__jump {
    gap: 0.5rem;
    white-space: nowrap;
  }

  .ui-table-pagination .ui-table-pagination__size { min-width: 8rem; }
  .ui-table-pagination .ui-table-pagination__page { width: 4.5rem; }
}
</style>
