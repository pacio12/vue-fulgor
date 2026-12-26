<script setup lang="ts">
import { computed, type Component } from 'vue'
import { getIconFromName, UiIcon, type IconProps } from '@vue-fulgor/ui'
import type { AdminIcon } from '../../router/types'

const props = withDefaults(defineProps<{ icon: AdminIcon; size?: number }>(), { size: 18 })

/** A component can have a `name` too, but it also has something to render. */
function isIconProps(icon: AdminIcon): icon is IconProps {
  return (
    typeof icon === 'object' &&
    'name' in icon &&
    !('setup' in icon || 'render' in icon || 'template' in icon) &&
    Boolean(getIconFromName(icon.name as IconProps['name']))
  )
}

const iconProps = computed<IconProps | null>(() => {
  if (typeof props.icon === 'string') return { name: props.icon }
  return isIconProps(props.icon) ? props.icon : null
})
</script>

<template>
  <UiIcon v-if="iconProps" :size="size" v-bind="iconProps" />
  <!-- Sized with a style, which works on any svg. -->
  <component
    :is="icon as Component"
    v-else
    class="admin-icon"
    aria-hidden="true"
    :style="{ width: `${size}px`, height: `${size}px` }"
  />
</template>

<style scoped>
@layer components {
  .admin-icon { flex-shrink: 0; }
}
</style>
