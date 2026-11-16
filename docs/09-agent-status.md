# 09 — สถานะ Agent

[สารบัญ](00-index.md)

## แหล่งข้อมูลและการแสดงสถานะ

หน้า `Agent` อ่านรายการ `/agents/status` จำนวนสรุป `/agents/totals/status` และคิว restart/update แยกกัน ส่งคำค้นหาและ status ให้ Backend หน่วงค้นหา 300 ms; ใช้ limit/offset แบ่งหน้า

Backend เป็นผู้คำนวณสถานะตามเวลาติดต่อ Frontend แสดงข้อความและสี: เหลืองไม่ได้ติดต่อ 4–6 วัน และแดงตั้งแต่ 7 วันขึ้นไป การไม่ติดต่อไม่ได้แปลว่าฮาร์ดแวร์เสีย และไม่ใช่ผลยืนยันว่าอัปเดตสำเร็จแล้ว

| ข้อมูล | การใช้งานบนหน้า |
|---|---|
| last_online / เวลาติดต่อ | แสดงการติดต่อของ Agent ล่าสุดตามข้อมูล API |
| updated_time ในคิว restart | ใช้จัดรูปแบบเวลาในตารางรอเริ่มเครื่องใหม่ |
| total/count/total_count | ใช้แบ่งหน้าเมื่อ API ส่งจำนวนที่ใช้ได้ |
| ไม่มีจำนวนจาก API | ใช้จำนวนแถวเท่าขนาดหน้าเป็นเงื่อนไขให้กดหน้าถัดไปได้ |
| คิว restart / update | ใช้ API แยก; จำนวนสำรองอิงความยาวรายการเมื่อสรุปไม่ได้ส่งค่าคิว |

การอ่านชุดนี้ไม่ผ่าน TTL cache กลาง การสรุปและคิวโหลดจาก effect ของหน้า; รอบ 5 นาทีที่เมนูเป็นคนละส่วน และไม่ได้หมายความว่าตาราง Agent หน้านี้ถูก polling ทุก 5 นาที

## เงื่อนไขข้อผิดพลาดในซอร์ส

`loadWaitingForRestart` เก็บคิว restart เมื่ออ่านสำเร็จ แต่ catch ปัจจุบันเรียก setter ของ waitingForUpdate เอกสารบันทึกพฤติกรรมตามไฟล์ ไม่ได้แก้โค้ดส่วนนี้

## ไฟล์ในส่วนนี้

- [`src/pages/Agents.jsx`](#module-src-pages-agents-jsx)

<a id="module-src-pages-agents-jsx"></a>

## src/pages/Agents.jsx

[src/pages/Agents.jsx](../src/pages/Agents.jsx)

**เชื่อมกับ:** [`../components/CustomizedInputBase`](03-layout-and-shared-components.md#module-src-components-customizedinputbase-jsx), [`../components/PageTitle`](03-layout-and-shared-components.md#module-src-components-pagetitle-jsx), [`../services/agentService`](10-api-services.md#module-src-services-agentservice-js), [`../services/departmentService`](10-api-services.md#module-src-services-departmentservice-js), [`../utilities/dateTime`](11-cache-and-datetime.md#module-src-utilities-datetime-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`getRows()`](#fn-getrows), [`getTotal()`](#fn-gettotal), [`Agent()`](#fn-agent), [`Agent.loadStatusTotals()`](#fn-agent-loadstatustotals), [`Agent.loadWaitingForRestart()`](#fn-agent-loadwaitingforrestart), [`Agent.loadWaitingForUpdate()`](#fn-agent-loadwaitingforupdate), [`Agent.loadDepartments()`](#fn-agent-loaddepartments), [`Agent.resetFilters()`](#fn-agent-resetfilters), [`Agent.changePageSize()`](#fn-agent-changepagesize), [`Agent.notificationForAgent()`](#fn-agent-notificationforagent)

<a id="fn-getrows"></a>

### `getRows()`

[src/pages/Agents.jsx:67](../src/pages/Agents.jsx#L67)

**รูปแบบในซอร์ส:** `function getRows(response)`

- **Input:** response จาก Agent API
- **Process:** ถ้า response เป็น array คืนค่านั้น; กรณีอื่นเลือก data, items หรือ results ด้วย ??; ไม่มีค่าคืน array ว่าง โดยไม่ตรวจชนิดค่าซ้อนอีกชั้น
- **Output:** ค่ารายการจาก response หรือ array ว่าง

<a id="fn-gettotal"></a>

### `getTotal()`

[src/pages/Agents.jsx:72](../src/pages/Agents.jsx#L72)

**รูปแบบในซอร์ส:** `function getTotal(response)`

- **Input:** payload จาก Agent API
- **Process:** อ่าน total/count/total_count แล้วแปลงเป็นตัวเลขเมื่อเป็นค่าที่ใช้ได้
- **Output:** จำนวนรายการ หรือ undefined เมื่อไม่มีจำนวนที่เชื่อถือได้

<a id="fn-agent"></a>

### `Agent()`

[src/pages/Agents.jsx:79](../src/pages/Agents.jsx#L79)

**รูปแบบในซอร์ส:** `function Agent()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** โหลดสรุปสถานะและคิวเริ่มเครื่องใหม่/อัปเดต; ค้นหารายการ Agent หน่วง 300 ms พร้อมตัวกรองสถานะและแบ่งหน้า
- **Output:** หน้า Agent Active พร้อมตารางและหน้าต่างคิว

**เรียก/เชื่อมโยง:** [`Agent.loadStatusTotals()`](#fn-agent-loadstatustotals), [`Agent.loadWaitingForUpdate()`](#fn-agent-loadwaitingforupdate), [`Agent.loadWaitingForRestart()`](#fn-agent-loadwaitingforrestart), [`Agent.loadDepartments()`](#fn-agent-loaddepartments), [`getAgentStatuses()`](10-api-services.md#fn-getagentstatuses), [`getRows()`](#fn-getrows), [`getTotal()`](#fn-gettotal), [`Agent.notificationForAgent()`](#fn-agent-notificationforagent), [`Agent.resetFilters()`](#fn-agent-resetfilters), [`formatThaiDateTime()`](11-cache-and-datetime.md#fn-formatthaidatetime)

<a id="fn-agent-loadstatustotals"></a>

### `Agent.loadStatusTotals()`

[src/pages/Agents.jsx:102](../src/pages/Agents.jsx#L102)

**รูปแบบในซอร์ส:** `async function loadStatusTotals()`

- **Input:** AbortSignal ของ effect
- **Process:** เรียก getAgentStatusTotals แล้วเก็บจำนวนแต่ละสถานะ
- **Output:** state สรุปจำนวน Agent

**เรียก/เชื่อมโยง:** [`getAgentStatusTotals()`](10-api-services.md#fn-getagentstatustotals)

<a id="fn-agent-loadwaitingforrestart"></a>

### `Agent.loadWaitingForRestart()`

[src/pages/Agents.jsx:115](../src/pages/Agents.jsx#L115)

**รูปแบบในซอร์ส:** `async function loadWaitingForRestart()`

- **Input:** ไม่มีพารามิเตอร์; ใช้ AbortSignal ของ effect
- **Process:** เรียก getAgentWaitingForRestart; รับเฉพาะ response ที่เป็น array มิฉะนั้นใช้ array ว่าง; ส่วน catch ปัจจุบันล้าง waitingForUpdate
- **Output:** state คิวรอเริ่มเครื่องใหม่เมื่อสำเร็จ

**เรียก/เชื่อมโยง:** [`getAgentWaitingForRestart()`](10-api-services.md#fn-getagentwaitingforrestart)

<a id="fn-agent-loadwaitingforupdate"></a>

### `Agent.loadWaitingForUpdate()`

[src/pages/Agents.jsx:126](../src/pages/Agents.jsx#L126)

**รูปแบบในซอร์ส:** `async function loadWaitingForUpdate()`

- **Input:** ไม่มีพารามิเตอร์; ใช้ AbortSignal ของ effect
- **Process:** เรียก getAgentWaitingForUpdate; รับเฉพาะ response ที่เป็น array มิฉะนั้นใช้ array ว่าง
- **Output:** state คิวรออัปเดต

**เรียก/เชื่อมโยง:** [`getAgentWaitingForUpdate()`](10-api-services.md#fn-getagentwaitingforupdate)

<a id="fn-agent-loaddepartments"></a>

### `Agent.loadDepartments()`

[src/pages/Agents.jsx:146](../src/pages/Agents.jsx#L146)

**รูปแบบในซอร์ส:** `async function loadDepartments()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** อ่านรายการแผนกด้วย getDepartments เพื่อใช้ประกอบหน้าจอ
- **Output:** state แผนก

**เรียก/เชื่อมโยง:** [`getDepartments()`](10-api-services.md#fn-getdepartments)

<a id="fn-agent-resetfilters"></a>

### `Agent.resetFilters()`

[src/pages/Agents.jsx:200](../src/pages/Agents.jsx#L200)

**รูปแบบในซอร์ส:** `(callback) =>`

- **Input:** setter ของตัวกรอง
- **Process:** คืน event handler ที่ส่ง event.target.value ไป setter แล้วกลับหน้า 1 และขนาดหน้า 10
- **Output:** ฟังก์ชันเปลี่ยนตัวกรองและรีเซ็ตการแบ่งหน้า

<a id="fn-agent-changepagesize"></a>

### `Agent.changePageSize()`

[src/pages/Agents.jsx:206](../src/pages/Agents.jsx#L206)

**รูปแบบในซอร์ส:** `(event) =>`

- **Input:** event เลือกจำนวนแถว
- **Process:** แปลง value เป็น Number แล้วกลับหน้า 1
- **Output:** pageSize และ pageNumber เปลี่ยน

<a id="fn-agent-notificationforagent"></a>

### `Agent.notificationForAgent()`

[src/pages/Agents.jsx:211](../src/pages/Agents.jsx#L211)

**รูปแบบในซอร์ส:** `(isOepn, type) =>`

- **Input:** isOepn และประเภทคิว
- **Process:** กำหนดเปิด/ปิด dialog กับประเภท restart/update ที่จะแสดง
- **Output:** หน้าต่างคิวที่เลือก

[กลับสารบัญ](00-index.md)
