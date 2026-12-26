import { computed, ref } from 'vue'

/** Whether a media query matches. The listener stays: call it from a store, not from components. */
export function useMediaQuery(query: string) {
  const matches = ref(false)

  if (typeof window !== 'undefined' && window.matchMedia) {
    const list = window.matchMedia(query)
    matches.value = list.matches
    list.addEventListener('change', (event) => (matches.value = event.matches))
  }

  return computed(() => matches.value)
}
