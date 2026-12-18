import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const backend = 'http://127.0.0.1:3000'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [vue()],
  server: {
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      // 后端素材路由挂在 /material；同时保留旧拼写 /materiak 以兼容。
      // 用正则锚定，避免把前端路由 /materials 也代理到后端。
      '^/material/': { target: backend, changeOrigin: true },
      '^/materiak': { target: backend, changeOrigin: true },
    },
  },
})
