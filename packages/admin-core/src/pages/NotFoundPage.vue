<script setup lang="ts">
import { useRouter } from 'vue-router'
import { UiButton } from '@vue-fulgor/ui'

const router = useRouter()
</script>

<template>
  <div class="nf-shell">

    <!-- Decorative blobs — same technique as the login page -->
    <div class="nf-blob nf-blob--1" />
    <div class="nf-blob nf-blob--2" />

    <div class="nf-content">

      <!-- Number 404 -->
      <p class="nf-code">404</p>

      <!-- Text -->
      <h1 class="nf-title">Page not found</h1>
      <p class="nf-sub">
        The page you're looking for doesn't exist or has been moved.
      </p>

      <!-- Actions -->
      <div class="nf-actions">
        <UiButton variant="primary" icon="house" @click="router.push('/')">
          Back to home
        </UiButton>
        <UiButton variant="secondary" icon="chevronLeft" @click="router.back()">
          Go back
        </UiButton>
      </div>

    </div>
  </div>
</template>

<style scoped>
@layer components {
  .nf-shell {
    font-family: var(--vf-font-sans);
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background: var(--color-bg);
  }

  /* Blobs — same technique as the login page */
  .nf-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(100px);
    opacity: 0.12;
    pointer-events: none;
  }
  .nf-blob--1 {
    width: 520px; height: 520px;
    background: var(--color-primary);
    top: -140px; right: -140px;
  }
  .nf-blob--2 {
    width: 400px; height: 400px;
    background: var(--color-secondary);
    bottom: -100px; left: -100px;
  }

  /* Content */
  .nf-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 1rem;
    padding: 2rem;
    max-width: 480px;
  }

  .nf-code {
    font-size: clamp(6rem, 20vw, 10rem);
    font-weight: 800;
    letter-spacing: -0.05em;
    line-height: 1;
    background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    user-select: none;
  }

  .nf-title {
    font-size: 1.375rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--color-text);
  }

  .nf-sub {
    font-size: 0.9375rem;
    color: var(--color-text-muted);
    line-height: 1.6;
  }

  .nf-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 0.5rem;
  }
}
</style>