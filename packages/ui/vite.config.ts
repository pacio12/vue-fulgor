// packages/ui/vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'VueFulgorUI',
      fileName: 'index',
      formats: ['es']
    },
    rollupOptions: {
      external: ['vue', '@tanstack/vue-table', '@floating-ui/vue', '@lucide/vue']
    }
  }
})