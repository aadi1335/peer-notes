import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5050,
    allowedHosts: [
      '3653977a2c16.ngrok-free.app' 
    ]
  }
})
