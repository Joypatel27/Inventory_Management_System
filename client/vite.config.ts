import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import flowbiteReact from "flowbite-react/plugin/vite";

export default defineConfig({
  plugins: [react(), flowbiteReact()],
  server: {
    allowedHosts: [
      "ims7.it.idolcodesource.in",
      "washbasin-status-unselfish.ngrok-free.dev"
      
    ]
  }
})