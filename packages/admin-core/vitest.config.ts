import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // Test against the ui sources, so the tests do not depend on its last build.
      '@vue-fulgor/ui': fileURLToPath(new URL('../ui/src/index.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
    // Without this, stylesheets are empty even when imported with ?raw.
    css: true,
  },
})
