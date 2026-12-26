<script setup lang="ts">
import { ref } from 'vue'
import UiAlert from './UiAlert.vue'
import {useToast} from '../../composables/useToast'

const toast = useToast()

const toastList = ref(toast.toasts);

</script>

<template>
  <Teleport to="body">
    <div
        class="ui-toast-viewport"
        aria-live="polite"
        aria-atomic="true"
    >
      <TransitionGroup name="ui-toast">
        <div
            v-for="item in toastList"
            :key="item.id"
            class="ui-toast-item"
        >
          <UiAlert
              :variant="item.variant"
              :title="item.title"
              :dismissible="item.dismissible"
              @dismiss="toast.remove(item.id)"
          >
            {{ item.message }}
          </UiAlert>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
@layer components {
  .ui-toast-viewport {
    font-family: var(--vf-font-sans);
    position: fixed;
    top: 1rem;
    right: 1rem;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: min(420px, calc(100vw - 2rem));
    pointer-events: none;
  }

  .ui-toast-item {
    pointer-events: auto;
  }

  .ui-toast-enter-active,
  .ui-toast-leave-active {
    transition:
        opacity 220ms cubic-bezier(0.16, 1, 0.3, 1),
        transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .ui-toast-enter-from,
  .ui-toast-leave-to {
    opacity: 0;
    transform: translateY(-10px) scale(0.96);
  }

  .ui-toast-move {
    transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }
}
</style>