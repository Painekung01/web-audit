# 03 — การเริ่มแอป เมนู และส่วนแสดงผลร่วม

[สารบัญ](00-index.md)

## จุดเริ่มและการส่งต่อ

`index.html` มี `#root`; `main.jsx` สร้าง React root และครอบ `StrictMode`, `StyledEngineProvider` และ `ThemeProvider`; `App` สร้าง HashRouter; `ResponsiveDrawer` จึงเลือกหน้าที่จะแสดง

ในโหมดพัฒนา StrictMode อาจเรียก effect รอบตรวจเพิ่มเติม จึงต้องแยกการเรียก effect ออกจากคำสั่งที่เกิดจากผู้ใช้จริง การยกเลิกผลเก่าในหน้าที่รองรับใช้ AbortController/ลำดับคำขอ ส่วน cache ร่วมช่วยรวมคำขออ่าน key เดียวกัน

## จำนวนงานบนเมนู

จำนวนโปรแกรมอ่านจาก `todayTotal` ของ `/audit/program-page`; RAM และ Storage อ่านจาก `/hardware-reports/pending-counts` ซึ่งนับเครื่องที่มีรายการรอตรวจ ไม่ใช่จำนวนแถวเหตุการณ์ เมนูเรียกเริ่มต้น ทุก 5 นาที เมื่อ focus/กลับมาเห็นแท็บ และ event เปลี่ยนสถานะ; รอบ refreshVisible จะไม่โหลดหาก `document.hidden`

## ส่วนแสดงผลร่วม

`PageTitle` แสดงหัวเรื่อง; `CustomizedInputBase` รับค่าและ callback ค้นหาจากหน้าที่ใช้; ไอคอนใน `components/icons/` วาดด้วย SVG ไม่มี API ภายใน ส่วน `MultipleSelectCheckmarks` และ `SelectLabels` ยังอยู่ในซอร์ส แต่หน้ารายการเครื่องปัจจุบันจัดตัวเลือกไว้ภายใน `Computers.jsx` แล้ว

## ไฟล์ในส่วนนี้

- [`src/App.jsx`](#module-src-app-jsx)
- [`src/appTheme.js`](#module-src-apptheme-js)
- [`src/components/CustomizedInputBase.jsx`](#module-src-components-customizedinputbase-jsx)
- [`src/components/icons/DisplayIcon.jsx`](#module-src-components-icons-displayicon-jsx)
- [`src/components/icons/GpuIcon.jsx`](#module-src-components-icons-gpuicon-jsx)
- [`src/components/icons/RamIcon.jsx`](#module-src-components-icons-ramicon-jsx)
- [`src/components/MultipleSelectCheckmarks.jsx`](#module-src-components-multipleselectcheckmarks-jsx)
- [`src/components/PageTitle.jsx`](#module-src-components-pagetitle-jsx)
- [`src/components/SelectLabels.jsx`](#module-src-components-selectlabels-jsx)
- [`src/components/Sidebar/ResponsiveDrawer.jsx`](#module-src-components-sidebar-responsivedrawer-jsx)
- [`src/main.jsx`](#module-src-main-jsx)

<a id="module-src-app-jsx"></a>

## src/App.jsx

[src/App.jsx](../src/App.jsx)

**เชื่อมกับ:** [`./components/Sidebar/ResponsiveDrawer`](#module-src-components-sidebar-responsivedrawer-jsx)

**ไลบรารี:** `react-router-dom`

**ฟังก์ชัน:** [`App()`](#fn-app)

<a id="fn-app"></a>

### `App()`

[src/App.jsx:4](../src/App.jsx#L4)

**รูปแบบในซอร์ส:** `function App()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ครอบส่วนแสดงผลด้วย HashRouter แล้วส่งงานจัดเมนูและเส้นทางให้ ResponsiveDrawer
- **Output:** ต้นไม้ React ของแอป

<a id="module-src-apptheme-js"></a>

## src/appTheme.js

[src/appTheme.js](../src/appTheme.js)

ค่าคงที่ Theme MUI; กำหนด Prompt, typography และ overrides ของปุ่ม ช่องกรอก ตาราง และ dialog ไม่มี named function แยก

**ไลบรารี:** `@mui/material`

<a id="module-src-components-customizedinputbase-jsx"></a>

## src/components/CustomizedInputBase.jsx

[src/components/CustomizedInputBase.jsx](../src/components/CustomizedInputBase.jsx)

**ไลบรารี:** `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`CustomizedInputBase()`](#fn-customizedinputbase)

<a id="fn-customizedinputbase"></a>

### `CustomizedInputBase()`

[src/components/CustomizedInputBase.jsx:6](../src/components/CustomizedInputBase.jsx#L6)

**รูปแบบในซอร์ส:** `function CustomizedInputBase({ value, onChange, placeholder = "Search...", sx = {} })`

- **Input:** value, onChange, placeholder และ sx
- **Process:** แสดงช่องค้นหาแบบควบคุมค่าจากผู้เรียก; ป้องกัน submit ของ form; ปุ่มรูปค้นหาไม่มีคำขอ API ของตัวเอง
- **Output:** ช่องค้นหาและ event เปลี่ยนข้อความกลับไปผู้เรียก

<a id="module-src-components-icons-displayicon-jsx"></a>

## src/components/icons/DisplayIcon.jsx

[src/components/icons/DisplayIcon.jsx](../src/components/icons/DisplayIcon.jsx)

**ไลบรารี:** `react`

**ฟังก์ชัน:** [`DisplayIcon()`](#fn-displayicon)

<a id="fn-displayicon"></a>

### `DisplayIcon()`

[src/components/icons/DisplayIcon.jsx:3](../src/components/icons/DisplayIcon.jsx#L3)

**รูปแบบในซอร์ส:** `function DisplayIcon(props)`

- **Input:** props ของ SVG
- **Process:** วาดไอคอนจอด้วย svg ขนาดเริ่มต้น 20 px ใช้ currentColor และส่ง props ต่อให้องค์ประกอบ svg
- **Output:** React SVG icon

<a id="module-src-components-icons-gpuicon-jsx"></a>

## src/components/icons/GpuIcon.jsx

[src/components/icons/GpuIcon.jsx](../src/components/icons/GpuIcon.jsx)

**ไลบรารี:** `react`

**ฟังก์ชัน:** [`GpuIcon()`](#fn-gpuicon)

<a id="fn-gpuicon"></a>

### `GpuIcon()`

[src/components/icons/GpuIcon.jsx:3](../src/components/icons/GpuIcon.jsx#L3)

**รูปแบบในซอร์ส:** `function GpuIcon(props)`

- **Input:** props ของ SVG
- **Process:** วาดไอคอนการ์ดจอด้วยเส้น stroke currentColor แล้วส่ง props ต่อให้องค์ประกอบ svg
- **Output:** React SVG icon

<a id="module-src-components-icons-ramicon-jsx"></a>

## src/components/icons/RamIcon.jsx

[src/components/icons/RamIcon.jsx](../src/components/icons/RamIcon.jsx)

**ไลบรารี:** `react`

**ฟังก์ชัน:** [`RamIcon()`](#fn-ramicon)

<a id="fn-ramicon"></a>

### `RamIcon()`

[src/components/icons/RamIcon.jsx:3](../src/components/icons/RamIcon.jsx#L3)

**รูปแบบในซอร์ส:** `function RamIcon({ color = 'currentColor', ...props })`

- **Input:** color ซึ่งเริ่มต้น currentColor และ props อื่น
- **Process:** วาดไอคอนหน่วยความจำด้วย fill ตาม color แล้วส่ง props ต่อให้องค์ประกอบ svg
- **Output:** React SVG icon

<a id="module-src-components-multipleselectcheckmarks-jsx"></a>

## src/components/MultipleSelectCheckmarks.jsx

[src/components/MultipleSelectCheckmarks.jsx](../src/components/MultipleSelectCheckmarks.jsx)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`MultipleSelectCheckmarks()`](#fn-multipleselectcheckmarks)

<a id="fn-multipleselectcheckmarks"></a>

### `MultipleSelectCheckmarks()`

[src/components/MultipleSelectCheckmarks.jsx:24](../src/components/MultipleSelectCheckmarks.jsx#L24)

**รูปแบบในซอร์ส:** `function MultipleSelectCheckmarks({ selectedFields = [], onChange, columns = [] })`

- **Input:** selectedFields, onChange และ columns
- **Process:** แสดง Select หลายค่า; แปลง field เป็น headerName ในข้อความสรุปและแสดงไอคอนตามการเลือก
- **Output:** ตัวเลือกฟิลด์; การเลือกส่งผ่าน onChange

<a id="module-src-components-pagetitle-jsx"></a>

## src/components/PageTitle.jsx

[src/components/PageTitle.jsx](../src/components/PageTitle.jsx)

**ไลบรารี:** `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`PageTitle()`](#fn-pagetitle)

<a id="fn-pagetitle"></a>

### `PageTitle()`

[src/components/PageTitle.jsx:4](../src/components/PageTitle.jsx#L4)

**รูปแบบในซอร์ส:** `function PageTitle({ title, description, breadcrumbs = [], showBreadcrumbs = true, sx = {} })`

- **Input:** title, description, breadcrumbs, showBreadcrumbs และ sx
- **Process:** แสดงหัวเรื่อง คำอธิบายเมื่อมีค่า และลำดับตำแหน่งหน้าหากเปิดไว้
- **Output:** ส่วนหัวหน้าจอ

<a id="module-src-components-selectlabels-jsx"></a>

## src/components/SelectLabels.jsx

[src/components/SelectLabels.jsx](../src/components/SelectLabels.jsx)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`SelectLabels()`](#fn-selectlabels)

<a id="fn-selectlabels"></a>

### `SelectLabels()`

[src/components/SelectLabels.jsx:8](../src/components/SelectLabels.jsx#L8)

**รูปแบบในซอร์ส:** `function SelectLabels({onFilterChange,value,menuItems})`

- **Input:** onFilterChange, value และ menuItems
- **Process:** สร้าง Select จาก menuItems; ค่าส่งกลับเป็น item.field; ป้ายในไฟล์ยังเป็น Age
- **Output:** ตัวเลือกและ event ผ่าน onFilterChange

<a id="module-src-components-sidebar-responsivedrawer-jsx"></a>

## src/components/Sidebar/ResponsiveDrawer.jsx

[src/components/Sidebar/ResponsiveDrawer.jsx](../src/components/Sidebar/ResponsiveDrawer.jsx)

**เชื่อมกับ:** [`../Computer/Computers`](04-computers-and-hardware-details.md#module-src-components-computer-computers-jsx), [`../../pages/Agents`](09-agent-status.md#module-src-pages-agents-jsx), [`../../pages/ProgramsReports`](05-program-review-workflow.md#module-src-pages-programsreports-jsx), [`../../pages/HardwareReports`](08-hardware-reports.md#module-src-pages-hardwarereports-jsx), [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`../../services/hardwareReportService`](10-api-services.md#module-src-services-hardwarereportservice-js)

**ไลบรารี:** `react`, `prop-types`, `@mui/material`, `@mui/icons-material`, `react-router-dom`

**ฟังก์ชัน:** [`ResponsiveDrawer()`](#fn-responsivedrawer), [`ResponsiveDrawer.loadPrograms()`](#fn-responsivedrawer-loadprograms), [`ResponsiveDrawer.loadHardware()`](#fn-responsivedrawer-loadhardware), [`ResponsiveDrawer.refreshVisible()`](#fn-responsivedrawer-refreshvisible), [`ResponsiveDrawer.handleDrawerClose()`](#fn-responsivedrawer-handledrawerclose), [`ResponsiveDrawer.handleDrawerTransitionEnd()`](#fn-responsivedrawer-handledrawertransitionend), [`ResponsiveDrawer.handleDrawerToggle()`](#fn-responsivedrawer-handledrawertoggle)

<a id="fn-responsivedrawer"></a>

### `ResponsiveDrawer()`

[src/components/Sidebar/ResponsiveDrawer.jsx:42](../src/components/Sidebar/ResponsiveDrawer.jsx#L42)

**รูปแบบในซอร์ส:** `function ResponsiveDrawer(props)`

- **Input:** window ที่ส่งเข้ามาได้ และ state การเปิดเมนู
- **Process:** เลือก Drawer ถาวรหรือชั่วคราวตามขนาดจอ; ผูก Routes ของ 5 หน้าหลัก; โหลดจำนวนงานและตั้งตัวฟังเพื่อรีเฟรชเมื่อจำเป็น
- **Output:** กรอบแอป เมนู หน้าเป้าหมาย และจำนวนงาน

**เรียก/เชื่อมโยง:** [`ResponsiveDrawer.refreshVisible()`](#fn-responsivedrawer-refreshvisible), [`ResponsiveDrawer.handleDrawerClose()`](#fn-responsivedrawer-handledrawerclose)

<a id="fn-responsivedrawer-loadprograms"></a>

### `ResponsiveDrawer.loadPrograms()`

[src/components/Sidebar/ResponsiveDrawer.jsx:54](../src/components/Sidebar/ResponsiveDrawer.jsx#L54)

**รูปแบบในซอร์ส:** `async function loadPrograms()`

- **Input:** AbortSignal ที่ใช้กับการโหลด
- **Process:** อ่าน getProgramAuditPage แล้วนำ todayTotal ไปแสดงป้ายเมนู; ใช้ลำดับการเรียกกันผลเก่าทับผลใหม่
- **Output:** จำนวนรายการโปรแกรมบนเมนู

**เรียก/เชื่อมโยง:** [`getProgramAuditPage()`](10-api-services.md#fn-getprogramauditpage)

<a id="fn-responsivedrawer-loadhardware"></a>

### `ResponsiveDrawer.loadHardware()`

[src/components/Sidebar/ResponsiveDrawer.jsx:64](../src/components/Sidebar/ResponsiveDrawer.jsx#L64)

**รูปแบบในซอร์ส:** `async function loadHardware()`

- **Input:** AbortSignal ที่ใช้กับการโหลด
- **Process:** อ่าน getHardwarePendingCounts แล้วแยกจำนวนเครื่อง RAM และ Storage; กันผลตอบกลับเก่าด้วยลำดับคำขอ
- **Output:** จำนวนเครื่องที่มีรายการฮาร์ดแวร์รอตรวจ

**เรียก/เชื่อมโยง:** [`getHardwarePendingCounts()`](10-api-services.md#fn-gethardwarependingcounts)

<a id="fn-responsivedrawer-refreshvisible"></a>

### `ResponsiveDrawer.refreshVisible()`

[src/components/Sidebar/ResponsiveDrawer.jsx:74](../src/components/Sidebar/ResponsiveDrawer.jsx#L74)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ข้ามการโหลดเมื่อ document.hidden; เมื่อหน้าเปิดอยู่จึงเรียกโหลดจำนวนโปรแกรมและฮาร์ดแวร์
- **Output:** เริ่มรีเฟรชจำนวนงานที่เมนู

**เรียก/เชื่อมโยง:** [`ResponsiveDrawer.loadPrograms()`](#fn-responsivedrawer-loadprograms), [`ResponsiveDrawer.loadHardware()`](#fn-responsivedrawer-loadhardware)

<a id="fn-responsivedrawer-handledrawerclose"></a>

### `ResponsiveDrawer.handleDrawerClose()`

[src/components/Sidebar/ResponsiveDrawer.jsx:91](../src/components/Sidebar/ResponsiveDrawer.jsx#L91)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ระบุว่ากำลังปิด Drawer แล้วตั้ง mobileOpen เป็น false
- **Output:** เมนูมือถือเริ่มปิด

<a id="fn-responsivedrawer-handledrawertransitionend"></a>

### `ResponsiveDrawer.handleDrawerTransitionEnd()`

[src/components/Sidebar/ResponsiveDrawer.jsx:96](../src/components/Sidebar/ResponsiveDrawer.jsx#L96)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ปลด isClosing หลังจบ transition
- **Output:** อนุญาตให้สลับเมนูครั้งต่อไป

<a id="fn-responsivedrawer-handledrawertoggle"></a>

### `ResponsiveDrawer.handleDrawerToggle()`

[src/components/Sidebar/ResponsiveDrawer.jsx:100](../src/components/Sidebar/ResponsiveDrawer.jsx#L100)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** สลับ mobileOpen เฉพาะเมื่อไม่ได้กำลังปิด Drawer
- **Output:** เปิดหรือปิดเมนูมือถือ

<a id="module-src-main-jsx"></a>

## src/main.jsx

[src/main.jsx](../src/main.jsx)

จุดเริ่มการ render; ไม่มี named function แยกในไฟล์ ใช้ createRoot แล้วครอบ provider ก่อน App

**เชื่อมกับ:** [`./App.jsx`](#module-src-app-jsx), [`./appTheme.js`](#module-src-apptheme-js)

**ไลบรารี:** `react`, `react-dom`, `@mui/material`

[กลับสารบัญ](00-index.md)
