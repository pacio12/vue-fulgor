// packages/ui/vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      name: 'VueFulgorUI',
      fileName: 'index',
      formats: ['es']
    },
    rollupOptions: {
      external: ['vue', '@tanstack/vue-table', '@floating-ui/vue', '@lucide/vue']
    }
  }
})