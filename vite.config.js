import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue({
    compilerOptions: {
      isCustomElement: (tag) => tag === 'iconify-icon'
    }
  })],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        // target: 'http://8.140.28.233',
        changeOrigin: true
      }
    }
  }
})
