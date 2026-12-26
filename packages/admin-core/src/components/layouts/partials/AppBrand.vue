<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAdminCore } from '../../../composables/useAdminCore'
import { useAdminLabels } from '../../../composables/useAdminLabels'
import { defaultBrandName } from '../../../core/labels'
import { normalizePath } from '../../../router'
import VueFulgorLogo from '../../base/VueFulgorLogo.vue'

defineProps<{ collapsed?: boolean }>()

defineSlots<{ default?: (props: { collapsed: boolean }) => unknown }>()

const { options } = useAdminCore()
const labels = useAdminLabels()

const name = computed(() => options.brand?.name ?? defaultBrandName)
const to = computed(() => options.brand?.to ?? normalizePath(options.homePath))
</script>

<template>
  <RouterLink :to="to" class="app-brand" :aria-label="`${name}, ${labels.home}`">
    <slot :collapsed="collapsed">
      <VueFulgorLogo v-if="name === defaultBrandName" :variant="collapsed ? 'mark' : 'full'" :size="28" label="" />
      <span v-else-if="collapsed" class="app-brand__initial">{{ name.charAt(0) }}</span>
      <span v-else class="app-brand__name">{{ name }}</span>
    </slot>
  </RouterLink>
</template>

<style scoped>
@layer components {
  .app-brand {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    border-radius: var(--vf-radius-sm);
    color: inherit;
  }

  .app-brand:focus-visible {
    outline: var(--vf-focus-width) solid var(--vf-color-focus);
    outline-offset: var(--vf-focus-offset);
  }

  .app-brand__name {
    overflow: hidden;
    font-size: 1.0625rem;
    font-weight: var(--vf-font-weight-semibold);
    letter-spacing: -0.02em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .app-brand__initial {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: var(--vf-radius-md);
    background: var(--vf-color-primary);
    color: var(--vf-color-on-primary);
    font-weight: var(--vf-font-weight-semibold);
    text-transform: uppercase;
  }
}
</style>
