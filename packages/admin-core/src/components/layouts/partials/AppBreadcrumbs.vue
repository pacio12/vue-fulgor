<template>
  <nav aria-label="Breadcrumb" class="breadcrumbs">
    <template v-for="(item, index) in items" :key="`${item.label}-${index}`">

      <!-- Separator -->
      <UiIcon
          v-if="index > 0"
          name="chevronRight"
          :size="14"
          class="breadcrumbs__sep"
          aria-hidden="true"
      />

      <!-- Item with dropdown — whole label is the trigger -->
      <UiDropdown v-if="item.children?.length">
        <UiDropdownTrigger class="breadcrumbs__pill breadcrumbs__pill--trigger">
          <UiIcon v-if="item.icon" v-bind="item.icon" :size="14" class="breadcrumbs__icon" />
          <span>{{ item.label }}</span>
          <UiIcon name="chevronDown" :size="13" class="breadcrumbs__chevron" />
        </UiDropdownTrigger>

        <UiDropdownContent align="start" side="bottom">
          <template v-for="child in item.children" :key="child.path ?? child.label">

            <!-- Leaf — navigable -->
            <UiDropdownItem
                v-if="child.path"
                @select="$router.push(`/${child.path}`)"
            >
              <UiIcon v-if="child.icon" v-bind="child.icon" :size="15" />
              {{ child.label }}
            </UiDropdownItem>

            <!-- Group — section label + its children -->
            <template v-else-if="child.children?.length">
              <div class="breadcrumbs__dropdown-group-label">{{ child.label }}</div>
              <UiDropdownItem
                  v-for="grandchild in child.children"
                  :key="grandchild.path"
                  class="breadcrumbs__dropdown-subitem"
                  @select="grandchild.path && $router.push(`/${grandchild.path}`)"
              >
                <UiIcon v-if="grandchild.icon" v-bind="grandchild.icon" :size="15" />
                {{ grandchild.label }}
              </UiDropdownItem>
            </template>

          </template>
        </UiDropdownContent>
      </UiDropdown>

      <!-- Plain link (navigable, no children, not the current page) -->
      <RouterLink
          v-else-if="item.path && index < items.length - 1"
          :to="item.path"
          class="breadcrumbs__pill breadcrumbs__pill--link"
      >
        <UiIcon v-if="item.icon" v-bind="item.icon" :size="14" class="breadcrumbs__icon" />
        <span>{{ item.label }}</span>
      </RouterLink>

      <!-- Current page (last item, not interactive) -->
      <span v-else class="breadcrumbs__pill breadcrumbs__pill--current">
        <UiIcon v-if="item.icon" v-bind="item.icon" :size="14" class="breadcrumbs__icon" />
        {{ item.label }}
      </span>

    </template>
  </nav>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import {
  UiIcon,
  UiDropdown, UiDropdownTrigger, UiDropdownContent, UiDropdownItem,
} from '@vue-fulgor/ui'
import { useBreadcrumbs } from '../../../composables/useBreadcrumbs'

const { items } = useBreadcrumbs()
</script>

<style scoped>
@layer components {
  .breadcrumbs {
    display: flex;
    align-items: center;
    gap: 0.125rem;
    font-size: 0.8125rem;
    color: var(--color-text-muted);
    min-width: 0;
    flex-wrap: wrap;
  }

  .breadcrumbs__sep {
    color: var(--color-border);
    flex-shrink: 0;
    margin: 0 0.0625rem;
  }

  .breadcrumbs__icon {
    flex-shrink: 0;
  }

  /* Shared pill style for all breadcrumb segments */
  .breadcrumbs__pill {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.3125rem 0.5625rem;
    border-radius: var(--radius-md);
    white-space: nowrap;
    transition: background-color 150ms ease, color 150ms ease;
  }

  /* Navigable segments (link or dropdown trigger) */
  .breadcrumbs__pill--link,
  .breadcrumbs__pill--trigger {
    color: var(--color-text-muted);
    cursor: pointer;
  }

  .breadcrumbs__pill--link:hover,
  .breadcrumbs__pill--trigger:hover {
    background: var(--color-surface-offset);
    color: var(--color-text);
  }

  /* Open dropdown — keep the highlighted state */
  .breadcrumbs__pill--trigger[aria-expanded="true"] {
    background: var(--color-surface-offset);
    color: var(--color-text);
  }

  .breadcrumbs__pill--trigger[aria-expanded="true"] .breadcrumbs__chevron {
    transform: rotate(180deg);
  }

  .breadcrumbs__chevron {
    color: var(--color-text-muted);
    transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* Current page */
  .breadcrumbs__pill--current {
    color: var(--color-text);
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Dropdown content extras */
  .breadcrumbs__dropdown-group-label {
    padding: 0.375rem 0.75rem 0.25rem;
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--color-text-muted);
    opacity: 0.7;
  }

  .breadcrumbs__dropdown-subitem {
    padding-left: 1.625rem;
  }
}
</style>