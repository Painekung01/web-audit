import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // หรือ plugin อื่นๆ ที่คุณใช้อยู่

export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // The department mapping is owned by the sibling backend project.
      allow: ['..'],
    },
allowedHosts: true // อนุญาตทุก Host ภายนอก
  }
}) 
