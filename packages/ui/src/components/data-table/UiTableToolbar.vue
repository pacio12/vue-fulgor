<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import UiButton from '../base/UiButton.vue'
import UiIcon from '../base/UiIcon.vue'
import UiInput from '../form/UiInput.vue'
import type { DataTableLabels } from './types'

const props = defineProps<{
  search: string
  searchPlaceholder?: string
  selectedCount: number
  hasActiveFilters: boolean
  labels: DataTableLabels
}>()

const emit = defineEmits<{
  (e: 'update:search', value: string): void
  (e: 'reset'): void
}>()

const searchRef = ref<InstanceType<typeof UiInput> | null>(null)
const groupRef = ref<HTMLElement | null>(null)

// The actions of the selection go away with it, and the focus with the one just used.
watch(
  () => props.selectedCount > 0,
  async (hasSelection) => {
    if (hasSelection || !groupRef.value?.contains(document.activeElement)) return
    await nextTick()
    if (document.activeElement === document.body) searchRef.value?.focus()
  },
)
</script>

<template>
  <div class="ui-table-toolbar">
    <div class="ui-table-toolbar__group ui-table-toolbar__group--search">
      <UiInput
        ref="searchRef"
        class="ui-table-toolbar__search"
        type="search"
        :model-value="search"
        :placeholder="searchPlaceholder ?? labels.search"
        :aria-label="searchPlaceholder ?? labels.search"
        @update:model-value="emit('update:search', String($event ?? ''))"
      >
        <template #prefix>
          <UiIcon name="search" :size="16" />
        </template>
      </UiInput>

      <UiButton v-if="hasActiveFilters" variant="ghost" icon="x" @click="emit('reset')">
        {{ labels.reset }}
      </UiButton>
    </div>

    <div v-if="selectedCount || $slots.actions" ref="groupRef" class="ui-table-toolbar__group">
      <template v-if="selectedCount">
        <span class="ui-table-toolbar__selected" role="status">{{ labels.selected(selectedCount) }}</span>
        <slot name="bulk-actions" />
      </template>
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-table-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--vf-color-border);
  }

  .ui-table-toolbar__group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
  }

  .ui-table-toolbar__group--search { flex: 1 1 18rem; }

  .ui-table-toolbar .ui-table-toolbar__search { flex: 0 1 20rem; }

  .ui-table-toolbar__selected {
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-sm);
    white-space: nowrap;
  }

  @media (max-width: 40rem) {
    .ui-table-toolbar .ui-table-toolbar__search { flex: 1 1 12rem; }
  }
}
</style>
