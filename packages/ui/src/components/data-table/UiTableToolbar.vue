<script setup lang="ts">
import { computed } from 'vue'
import UiInput from '../form/UiInput.vue'
import UiButton from '../base/UiButton.vue'
import UiIcon from '../base/UiIcon.vue'

interface TableToolbarProps {
  search?: string
  searchPlaceholder?: string
  selectedCount?: number
  hasActiveFilters?: boolean
}

const props = withDefaults(defineProps<TableToolbarProps>(), {
  search: '',
  searchPlaceholder: 'Search...',
  selectedCount: 0,
  hasActiveFilters: false,
})

const emit = defineEmits<{
  (e: 'update:search', value: string): void
  (e: 'reset'): void
}>()

const showBulkActions = computed(() => props.selectedCount > 0)

function onSearchInput(value: string | number | undefined) {
  emit('update:search', value == null ? '' : String(value))
}
</script>

<template>
  <div class="ui-table-toolbar">
    <div class="ui-table-toolbar__left">
      <div class="ui-table-toolbar__search">
        <UiInput
            :model-value="search"
            :placeholder="searchPlaceholder"
            @update:modelValue="onSearchInput"
        >
          <template #leading>
            <UiIcon name="search" :size="16" />
          </template>
        </UiInput>
      </div>

      <UiButton
          v-if="hasActiveFilters"
          variant="ghost"
          size="sm"
          @click="$emit('reset')"
      >
        <UiIcon name="x" :size="16" />
        <span>Reset</span>
      </UiButton>
    </div>

    <div class="ui-table-toolbar__right">
      <div
          v-if="showBulkActions"
          class="ui-table-toolbar__bulk"
      >
        <span class="ui-table-toolbar__selected">
          {{ selectedCount }} selected
        </span>

        <slot name="bulk-actions" />
      </div>

      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .ui-table-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-5);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  .ui-table-toolbar__left,
  .ui-table-toolbar__right {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }

  .ui-table-toolbar__left {
    flex: 1;
  }

  .ui-table-toolbar__search {
    width: min(100%, 22rem);
  }

  .ui-table-toolbar__bulk {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
    padding: 0 var(--space-2);
  }

  .ui-table-toolbar__selected {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  @media (max-width: 768px) {
    .ui-table-toolbar {
      flex-direction: column;
      align-items: stretch;
    }

    .ui-table-toolbar__left,
    .ui-table-toolbar__right {
      width: 100%;
      justify-content: space-between;
      flex-wrap: wrap;
    }

    .ui-table-toolbar__search {
      width: 100%;
    }
  }
}
</style>