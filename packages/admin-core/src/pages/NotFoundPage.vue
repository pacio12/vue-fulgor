<script setup lang="ts">
import { useRouter } from 'vue-router'
import { UiButton } from '@vue-fulgor/ui'
import { useAdminLabels } from '../composables/useAdminLabels'
import { useUiStore } from '../stores/ui'

const router = useRouter()
const labels = useAdminLabels()

// The page is outside the layout, which does it for the others.
useUiStore().initTheme()
</script>

<template>
  <main class="not-found">
    <p class="not-found__code">404</p>
    <h1 class="not-found__title">{{ labels.notFoundTitle }}</h1>
    <p class="not-found__text">{{ labels.notFoundText }}</p>

    <div class="not-found__actions">
      <UiButton icon="house" @click="router.push('/')">{{ labels.backToHome }}</UiButton>
      <UiButton variant="secondary" icon="chevronLeft" @click="router.back()">{{ labels.goBack }}</UiButton>
    </div>
  </main>
</template>

<style scoped>
@layer components {
  .not-found {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 2rem 1rem;
    background: var(--vf-color-bg);
    color: var(--vf-color-text);
    font-family: var(--vf-font-sans);
    text-align: center;
  }

  .not-found__code {
    color: var(--vf-color-primary-text);
    font-size: clamp(5rem, 20vw, 8rem);
    font-weight: var(--vf-font-weight-semibold);
    letter-spacing: -0.05em;
    line-height: 1;
  }

  .not-found__title {
    margin-top: 1.5rem;
    font-size: var(--vf-text-xl);
    font-weight: var(--vf-font-weight-semibold);
    letter-spacing: -0.03em;
  }

  .not-found__text {
    max-width: 28rem;
    margin-top: 0.5rem;
    color: var(--vf-color-text-muted);
    font-size: var(--vf-text-lg);
  }

  .not-found__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
    margin-top: 1.75rem;
  }
}
</style>
