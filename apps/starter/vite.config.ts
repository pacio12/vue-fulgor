import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  plugins: [vue(), tailwindcss()],
  resolve: command === 'serve'
    ? {
        alias: [
          {
            find: /^@vue-fulgor\/ui$/,
            replacement: fileURLToPath(
              new URL('../../packages/ui/src/index.ts', import.meta.url)
            )
          },
          {
            find: /^@vue-fulgor\/admin-core$/,
            replacement: fileURLToPath(
              new URL('../../packages/admin-core/src/index.ts', import.meta.url)
            )
          }
        ]
      }
    : undefined,
  devtools: {
    apply: 'serve'
  }
}))