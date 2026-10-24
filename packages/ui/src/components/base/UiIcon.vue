<script setup lang="ts">
import { computed } from 'vue'
import type {IconProps} from "../../icons";
import { getIconFromName } from '../../icons';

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
  />
</template>