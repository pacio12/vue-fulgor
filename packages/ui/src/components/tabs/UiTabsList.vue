<script setup lang="ts">
import { inject } from 'vue'
import { tabsKey } from './types'

const tabs = inject(tabsKey)
if (!tabs) throw new Error('UiTabsList must be used inside UiTabs')

function onKeydown(event: KeyboardEvent) {
  const list = event.currentTarget as HTMLElement
  const items = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'))
  const current = items.indexOf(document.activeElement as HTMLButtonElement)
  if (current < 0) return

  let next: number
  if (event.key === 'ArrowRight') next = (current + 1) % items.length
  else if (event.key === 'ArrowLeft') next = (current - 1 + items.length) % items.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = items.length - 1
  else return

  event.preventDefault()
  const item = items[next]!
  item.focus()
  tabs!.setActiveTab(item.dataset.value!)
}
</script>

<template>
  <div class="ui-tabs-list" :class="`ui-tabs-list--${tabs.variant}`" role="tablist" @keydown="onKeydown">
    <slot />
  </div>
</template>

<style scoped>
@layer components {
  .ui-tabs-list {
    display: flex;
    gap: 0.25rem;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
  }

  /* A shadow, because the active tab has to cover the line */
  .ui-tabs-list--line { box-shadow: inset 0 -1px var(--vf-color-border); }

  .ui-tabs-list--pills {
    width: fit-content;
    padding: 0.1875rem;
    border-radius: var(--vf-radius-md);
    background: var(--vf-color-surface-muted);
  }
}
</style>
