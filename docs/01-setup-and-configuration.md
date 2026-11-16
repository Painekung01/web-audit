# 01 — โครงสร้าง การตั้งค่า และการรัน

[สารบัญ](00-index.md)

## โครงสร้างโปรเจกต์

```text
web-audit-reports/
├── README.md                 แนะนำแอปและทางเข้าเอกสาร
├── docs/                     เอกสารแยกหัวข้อและผังระบบ
├── index.html                จุดวาง #root และชื่อหน้า Audit Reports
├── package.json              dependencies และคำสั่ง npm
├── package-lock.json         ล็อก dependency ที่ติดตั้ง
├── vite.config.js            React plugin และการอนุญาตอ่านโฟลเดอร์ข้างกัน
├── eslint.config.js          กฎตรวจซอร์ส
├── public/                   ไฟล์ที่ให้เว็บเซิร์ฟเวอร์ส่งตรง
├── src/
│   ├── main.jsx              เริ่ม React และติดตั้ง Theme
│   ├── App.jsx               HashRouter
│   ├── appTheme.js           รูปแบบ MUI กลาง
│   ├── components/           เมนู รายการเครื่อง และ component ร่วม
│   ├── dialogs/              หน้าต่างข้อมูลเครื่อง
│   ├── pages/                Agent และหน้ารายงาน
│   ├── services/             HTTP client, API services และ cache
│   ├── utilities/            ฟังก์ชันจัดวันเวลา
│   └── data/                 ข้อมูลจำลองสำหรับ fallback หน้าเครื่อง
└── tests/                    ชุดทดสอบด้วย Node; ไม่ได้เป็น service ของ Backend
```

ไฟล์ CSS หรือ component ที่ยังอยู่ในโฟลเดอร์ไม่ได้หมายความว่าทุกไฟล์ถูกเรียกจากหน้าปัจจุบัน ให้ตาม import จาก `src/main.jsx` และ Routes ใน `ResponsiveDrawer.jsx` ก่อน ส่วนไฟล์ผล build/ไฟล์บีบอัดไม่ใช่จุดเริ่มการทำงานของแอป

## ติดตั้งและรัน

ใช้ Node.js ที่รองรับ Vite ในโปรเจกต์: `^20.19.0 || >=22.12.0` ตาม `node_modules/vite/package.json` และ npm ที่มากับ Node.js

```powershell
cd D:\webAudit\web-audit-reports
npm ci
npm run dev
```

เปิด URL ที่ Vite แสดงใน terminal และเริ่ม Backend แยกตามคู่มือของ Backend ข้อมูลแผนกถูก import จาก `../windows-checklist-backend/departments.json` จึงต้องมีไฟล์ดังกล่าวอยู่ในโครงสร้างข้างกันด้วย

## การตั้งค่า API

สร้างหรือแก้ `.env` ที่ root ของ Frontend ด้วย URL ของ API ที่เบราว์เซอร์เข้าถึงได้ ตัวอย่างนี้เป็นค่าท้องถิ่น:

```dotenv
VITE_API_URL=http://localhost:3070
```

`httpClient.js` ใช้ `VITE_API_URL` และ fallback เป็น `http://localhost:3070` การเปลี่ยนค่านี้ต้องเริ่ม Vite ใหม่ หรือ build ใหม่สำหรับไฟล์ที่นำไปใช้งานแล้ว ค่าที่ขึ้นต้น `VITE_` เป็นค่าที่ฝังให้เบราว์เซอร์อ่านได้ จึงไม่ใช้เก็บรหัสผ่านหรือข้อมูลลับ

`departmentService.js` มีตัวแปร `VITE_HARDWARE_API_URL` แต่คำขอ HTTP ของส่วนนี้ถูก comment ไว้ พฤติกรรมปัจจุบันอ่าน JSON ที่ import มา การเปลี่ยนตัวแปรนี้อย่างเดียวจึงไม่เปลี่ยนแหล่งข้อมูลแผนก

## Build และตรวจงาน

```powershell
npm run build
npm run preview
```

`build` ใช้ Vite แปลง React/JSX และรวมไฟล์สำหรับใช้งานใน `dist/`; `preview` ใช้เปิดตรวจผล build ในเครื่อง เมื่อนำไปให้บริการจริงให้นำไฟล์ `dist/` ไปวางบนเว็บเซิร์ฟเวอร์และกำหนด API URL ให้ตรงสภาพแวดล้อม URL หน้าแอปใช้ `HashRouter` เช่น `/#/app-report`

```powershell
npm run lint
node --test tests/readCache.test.js
```

`lint` ตรวจตาม ESLint ของทั้งโปรเจกต์ ส่วนคำสั่งทดสอบข้างต้นตรวจพฤติกรรม cache ด้วยข้อมูลจำลอง ไม่ได้ทดสอบการเชื่อม MariaDB จริง

## ค่าตั้งที่มีผลต่อการทำงาน

| จุดตั้งค่า | ผลที่เกิดขึ้น |
|---|---|
| `vite.config.js` — React plugin | แปลง JSX ระหว่างพัฒนาและ build |
| `server.fs.allow: ['..']` | อนุญาต Vite อ่านไฟล์แผนกจากโปรเจกต์ข้างกัน |
| `server.allowedHosts: true` | ค่าปัจจุบันของ dev server ไม่ใช่การตั้งค่าของเว็บเซิร์ฟเวอร์หลัง deploy |
| `appTheme.js` | Theme MUI กลาง ใช้ Prompt; IBM Plex Sans Thai ใช้เฉพาะผังระบบในเอกสาร |
| `readCache.js` | TTL 30 วินาทีและสูงสุด 100 entry สำหรับผลอ่านที่ผ่าน cache ร่วม |
| หน้า Computers / Agents | หน่วงค้นหา 300 ms |
| หน้า ProgramsReports | หน่วงค้นหา 400 ms |
| ResponsiveDrawer | รีเฟรชจำนวนงานทุก 5 นาทีและเมื่อมี event ที่เกี่ยวข้อง |

ไม่พบหน้า Login หรือระบบ reset password ใน Routes ปัจจุบัน เอกสารจึงอธิบายเฉพาะเส้นทางที่มีในซอร์ส

## ตัวอย่างค่าจากซอร์ส

[vite.config.js:1](../vite.config.js#L1)

```js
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
```

การกำหนด API URL อยู่ที่ HTTP client:

[src/services/httpClient.js:1](../src/services/httpClient.js#L1)

```js
const defaultBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3070';
```

[กลับสารบัญ](00-index.md)
