import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/ziva-disaster-response/' : '/',
  plugins: [react()],
  server: {
    host: true,
    port: 8092,
  },
  preview: {
    host: true,
    port: 8092,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    exclude: ['node_modules', 'dist', 'tests/e2e/**'],
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/lib/**/*.js', 'src/services/**/*.js'],
    },
  },
})
