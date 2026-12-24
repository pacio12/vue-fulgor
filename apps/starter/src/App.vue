<script setup lang="ts">
import { useUiStore } from '@vue-fulgor/admin-core'

// Applied here as well as in AdminLayout, so standalone pages are themed too.
useUiStore().initTheme()
</script>

<template>
  <RouterView></RouterView>
</template>
