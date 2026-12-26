<script setup lang="ts">
import { computed } from 'vue'
import { useUiStore } from '../../stores/ui'

const ui = useUiStore()

const label = computed(() => {
  if (ui.theme === 'light')  return 'Switch to dark theme'
  if (ui.theme === 'dark')   return 'Use system theme'
  return 'Switch to light theme'
})
</script>

<template>
  <button
      type="button"
      class="theme-toggle"
      :aria-label="label"
      :title="label"
      @click="ui.toggleTheme()"
  >
    <span class="theme-toggle__track">

      <!-- Sun — light -->
      <span class="theme-toggle__icon" :class="ui.theme === 'light' ? 'is-active' : ui.theme === 'dark' ? 'is-prev' : 'is-next'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4"/>
          <line x1="12" y1="2"  x2="12" y2="4"/>
          <line x1="12" y1="20" x2="12" y2="22"/>
          <line x1="4.22" y1="4.22"   x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="2"  y1="12" x2="4"  y2="12"/>
          <line x1="20" y1="12" x2="22" y2="12"/>
          <line x1="4.22" y1="19.78"  x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64"  x2="19.78" y2="4.22"/>
        </svg>
      </span>

      <!-- Moon — dark -->
      <span class="theme-toggle__icon" :class="ui.theme === 'dark' ? 'is-active' : ui.theme === 'system' ? 'is-prev' : 'is-next'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </span>

      <!-- Monitor — system -->
      <span class="theme-toggle__icon" :class="ui.theme === 'system' ? 'is-active' : ui.theme === 'light' ? 'is-prev' : 'is-next'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="2" y="3" width="20" height="14" rx="2"/>
          <line x1="8"  y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
      </span>

    </span>
  </button>
</template>

<style scoped>
@layer components {
  .theme-toggle {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    color: var(--color-text-muted);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    transition:
      background-color 180ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 180ms cubic-bezier(0.16, 1, 0.3, 1),
      color 180ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .theme-toggle:hover {
    background: color-mix(in oklch, var(--color-primary) 8%, var(--color-surface));
    color: var(--color-text);
    border-color: color-mix(in oklch, var(--color-primary) 35%, var(--color-border));
  }

  .theme-toggle:active {
    transform: scale(0.94);
  }

  /* Track — overlapping icon stack */
  .theme-toggle__track {
    position: relative;
    width: 18px;
    height: 18px;
  }

  /* Icons — always overlapped, animated across three states */
  .theme-toggle__icon {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition:
      opacity 240ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 320ms cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform, opacity;
  }

  /* Active — centered and visible */
  .theme-toggle__icon.is-active {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  /* Previous — exits downward */
  .theme-toggle__icon.is-prev {
    opacity: 0;
    transform: translateY(8px) scale(0.6);
    pointer-events: none;
  }

  /* Next — enters from above */
  .theme-toggle__icon.is-next {
    opacity: 0;
    transform: translateY(-8px) scale(0.6);
    pointer-events: none;
  }
}
</style>