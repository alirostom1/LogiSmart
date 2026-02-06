import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server:{
    port: 4200
  },
  resolve: {
    alias: {
      '@': './src',
      '@features': path.resolve(__dirname,'./src/features'),
      '@assets': path.resolve(__dirname,'./src/assets'),
      '@lib' : path.resolve('./src/lib')
    }
  }
})
