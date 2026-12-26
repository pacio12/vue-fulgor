<script setup lang="ts">
import { computed } from 'vue'
import { getIconFromName, type IconProps } from '../../icons'

const props = withDefaults(defineProps<IconProps>(), {
  size: 18,
  strokeWidth: 2,
})

const iconComponent = computed(() => getIconFromName(props.name))
</script>

<template>
  <component
    :is="iconComponent"
    :size="size"
    :stroke-width="strokeWidth"
    :aria-hidden="$attrs['aria-label'] || $attrs['aria-labelledby'] ? undefined : 'true'"
    :role="$attrs['aria-label'] || $attrs['aria-labelledby'] ? 'img' : undefined"
    class="ui-icon"
  />
</template>

<style scoped>
@layer components {
  .ui-icon { flex-shrink: 0; }
}
</style>
