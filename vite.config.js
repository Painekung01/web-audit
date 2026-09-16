import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // หรือ plugin อื่นๆ ที่คุณใช้อยู่

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      'drinking-wow-responses-clark.trycloudflare.com',
      // หรือถ้าอยากให้รองรับทุก trycloudflare.com สามารถใส่เป็น true หรือใช้รูปแบบ wildcard ได้ (ขึ้นอยู่กับเวอร์ชัน Vite)
    ]
  }
}) 