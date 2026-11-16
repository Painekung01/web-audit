# 08 — รายงาน RAM และ Storage

[สารบัญ](00-index.md)

## หน้าเดียวรองรับ RAM และ Storage

Router ส่ง `reportType='ram'` หรือ `'storage'` ให้ `HardwareReports` แล้ว service ใช้ path ของประเภทนั้น คิวรอตรวจสอบและประวัติเป็นข้อมูลคนละชุด

| ส่วน | วิธีจัดข้อมูล |
|---|---|
| คิวรอตรวจสอบ | โหลดรายการ pending แล้วรวมตาม computerId/serialNo และ slot; ค้นหา/แบ่งหน้าภายในเว็บ |
| ประวัติรวม | API รับ limit/offset/search; จำนวนรวมมาจาก Backend |
| ประวัติรายเครื่อง | popup โหลดครั้งละ 12 และใช้ IntersectionObserver โหลดต่อเมื่อเลื่อนถึงท้าย |
| จำนวนบนเมนู | API pending-counts นับเครื่อง ไม่ใช่จำนวนแถวเปลี่ยนอุปกรณ์ |

ข้อความเพิ่ม/ถอด/เปลี่ยนอ่านจาก old และ new ที่ API ส่งมา Frontend ไม่คำนวณการจับคู่ SN หรือชี้ว่าฮาร์ดแวร์เปลี่ยนจากขนาดอย่างเดียว

## ลบจากคิวกับลบประวัติ

ปุ่มนำออกจากคิวเรียก DELETE audits/{auditId} แล้วตัดเฉพาะรายการรอตรวจนั้น ประวัติยังเป็นอีก endpoint หนึ่ง ส่วนลบประวัติมีเงื่อนไข `!active`, ประเภทตรง และ `canDeleteHistory`; Backend ต้องตรวจสิทธิ์/เงื่อนไขอีกชั้น การซ่อนปุ่มใน UI ไม่ใช่การรับรองสิทธิ์ลบ

หลังสำเร็จส่ง `hardware-status-changed` และล้าง cache หมวดอุปกรณ์ให้ป้ายเมนูโหลดจำนวนใหม่ การเปิดประวัติคนละเครื่องมีการกันผลคำขอเก่ามาทับ popup ปัจจุบัน

## ไฟล์ในส่วนนี้

- [`src/pages/HardwareReports.jsx`](#module-src-pages-hardwarereports-jsx)

<a id="module-src-pages-hardwarereports-jsx"></a>

## src/pages/HardwareReports.jsx

[src/pages/HardwareReports.jsx](../src/pages/HardwareReports.jsx)

**เชื่อมกับ:** [`../services/hardwareReportService`](10-api-services.md#module-src-services-hardwarereportservice-js), [`../utilities/dateTime`](11-cache-and-datetime.md#module-src-utilities-datetime-js)

**ไลบรารี:** `react`, `prop-types`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`formatDateTime()`](#fn-formatdatetime), [`hardwareValue()`](#fn-hardwarevalue), [`groupReportsBySlot()`](#fn-groupreportsbyslot), [`searchableText()`](#fn-searchabletext), [`MetricCard()`](#fn-metriccard), [`HardwareChangeValue()`](#fn-hardwarechangevalue), [`HardwareReports()`](#fn-hardwarereports), [`HardwareReports.loadPending()`](#fn-hardwarereports-loadpending), [`HardwareReports.loadHistory()`](#fn-hardwarereports-loadhistory), [`HardwareReports.loadHistoryPopup()`](#fn-hardwarereports-loadhistorypopup), [`HardwareReports.handleApprove()`](#fn-hardwarereports-handleapprove), [`HardwareReports.openHistoryPopup()`](#fn-hardwarereports-openhistorypopup), [`HardwareReports.handleDeleteHistory()`](#fn-hardwarereports-handledeletehistory), [`HardwareReports.switchView()`](#fn-hardwarereports-switchview)

<a id="fn-formatdatetime"></a>

### `formatDateTime()`

[src/pages/HardwareReports.jsx:50](../src/pages/HardwareReports.jsx#L50)

**รูปแบบในซอร์ส:** `function formatDateTime(value)`

- **Input:** value วันเวลา
- **Process:** ส่งต่อ formatDatabaseDateTime สำหรับรายงานฮาร์ดแวร์
- **Output:** ข้อความวันเวลา

**เรียก/เชื่อมโยง:** [`formatDatabaseDateTime()`](11-cache-and-datetime.md#fn-formatdatabasedatetime)

<a id="fn-hardwarevalue"></a>

### `hardwareValue()`

[src/pages/HardwareReports.jsx:54](../src/pages/HardwareReports.jsx#L54)

**รูปแบบในซอร์ส:** `function hardwareValue(hardware)`

- **Input:** object hardware ที่มี value และ unit
- **Process:** ไม่มี object แสดง ถอดออก; มี object แสดง value และ unit โดยใช้ GB เมื่อไม่ระบุหน่วย
- **Output:** ข้อความค่าฮาร์ดแวร์

<a id="fn-groupreportsbyslot"></a>

### `groupReportsBySlot()`

[src/pages/HardwareReports.jsx:59](../src/pages/HardwareReports.jsx#L59)

**รูปแบบในซอร์ส:** `function groupReportsBySlot(reports)`

- **Input:** reports ของเครื่อง
- **Process:** เลือก slot จาก old แล้ว new หรือขีด; จัด Map ตาม slot และเรียงแบบตัวเลขก่อนข้อความ
- **Output:** array กลุ่มรายการต่อ slot

<a id="fn-searchabletext"></a>

### `searchableText()`

[src/pages/HardwareReports.jsx:78](../src/pages/HardwareReports.jsx#L78)

**รูปแบบในซอร์ส:** `function searchableText(...values)`

- **Input:** ค่าแบบ rest arguments
- **Process:** ตัดค่าที่ไม่มี นำมาต่อและแปลงตัวพิมพ์เล็กเพื่อค้นหาภายในเว็บ
- **Output:** ข้อความค้นหารวม

<a id="fn-metriccard"></a>

### `MetricCard()`

[src/pages/HardwareReports.jsx:82](../src/pages/HardwareReports.jsx#L82)

**รูปแบบในซอร์ส:** `function MetricCard({ icon, label, value, detail, tone })`

- **Input:** label, value, icon และรูปแบบตาม props
- **Process:** แสดงจำนวนสรุปจากค่าที่ผู้เรียกส่งมา
- **Output:** ส่วนสรุปตัวเลข

<a id="fn-hardwarechangevalue"></a>

### `HardwareChangeValue()`

[src/pages/HardwareReports.jsx:131](../src/pages/HardwareReports.jsx#L131)

**รูปแบบในซอร์ส:** `function HardwareChangeValue({ oldHardware, newHardware })`

- **Input:** ข้อมูลก่อนและหลังของรายการ
- **Process:** ไม่มี old แสดง เพิ่ม; ไม่มี new แสดง ถอด … ออก; มีทั้งคู่แสดง เปลี่ยนจาก … เป็น …
- **Output:** ข้อความการเปลี่ยนอุปกรณ์

**เรียก/เชื่อมโยง:** [`hardwareValue()`](#fn-hardwarevalue)

<a id="fn-hardwarereports"></a>

### `HardwareReports()`

[src/pages/HardwareReports.jsx:175](../src/pages/HardwareReports.jsx#L175)

**รูปแบบในซอร์ส:** `function HardwareReports({ reportType })`

- **Input:** reportType เป็น ram หรือ storage
- **Process:** ใช้หน้าเดียวรองรับสองอุปกรณ์; คิวรวมตามเครื่องและ slot; ประวัติแบ่งหน้าที่ Backend; popup โหลดประวัติต่อเมื่อเลื่อนถึงท้าย
- **Output:** หน้า RAM Reports หรือ Storages Reports

**เรียก/เชื่อมโยง:** [`HardwareReports.loadPending()`](#fn-hardwarereports-loadpending), [`HardwareReports.loadHistory()`](#fn-hardwarereports-loadhistory), [`HardwareReports.loadHistoryPopup()`](#fn-hardwarereports-loadhistorypopup), [`groupReportsBySlot()`](#fn-groupreportsbyslot), [`searchableText()`](#fn-searchabletext), [`HardwareReports.switchView()`](#fn-hardwarereports-switchview), [`hardwareValue()`](#fn-hardwarevalue), [`formatDateTime()`](#fn-formatdatetime), [`HardwareReports.openHistoryPopup()`](#fn-hardwarereports-openhistorypopup), [`HardwareReports.handleApprove()`](#fn-hardwarereports-handleapprove)

<a id="fn-hardwarereports-loadpending"></a>

### `HardwareReports.loadPending()`

[src/pages/HardwareReports.jsx:203](../src/pages/HardwareReports.jsx#L203)

**รูปแบบในซอร์ส:** `async (signal) =>`

- **Input:** AbortSignal
- **Process:** อ่าน getHardwarePendingReports ตรวจ array และเก็บแถว; แยกสถานะโหลดกับ error
- **Output:** รายการรอตรวจสอบ

**เรียก/เชื่อมโยง:** [`getHardwarePendingReports()`](10-api-services.md#fn-gethardwarependingreports)

<a id="fn-hardwarereports-loadhistory"></a>

### `HardwareReports.loadHistory()`

[src/pages/HardwareReports.jsx:218](../src/pages/HardwareReports.jsx#L218)

**รูปแบบในซอร์ส:** `async ({ requestedPage = 0, requestedRowsPerPage = 10, searchText = '', signal, } = {}) =>`

- **Input:** AbortSignal และ state หน้า/ขนาดหน้า/คำค้นหา
- **Process:** ส่ง limit/offset/search ไป getHardwareChangeHistory แล้วเก็บ items และ total
- **Output:** ประวัติหน้าปัจจุบันและจำนวนรวม

**เรียก/เชื่อมโยง:** [`getHardwareChangeHistory()`](10-api-services.md#fn-gethardwarechangehistory)

<a id="fn-hardwarereports-loadhistorypopup"></a>

### `HardwareReports.loadHistoryPopup()`

[src/pages/HardwareReports.jsx:246](../src/pages/HardwareReports.jsx#L246)

**รูปแบบในซอร์ส:** `async ({ computer, offset = 0, append = false }) =>`

- **Input:** object ที่มี computer, offset และ append; ใช้ reportType จาก component
- **Process:** โหลดครั้งละ 12; กัน append ซ้อนและกันผลเก่าข้ามเครื่อง/ประเภท; ต่อรายการพร้อม nextOffset/hasMore/canDeleteHistory
- **Output:** ประวัติใน popup และสถานะโหลดเพิ่มเติม

**เรียก/เชื่อมโยง:** [`getHardwareChangeHistoryByComputer()`](10-api-services.md#fn-gethardwarechangehistorybycomputer)

<a id="fn-hardwarereports-handleapprove"></a>

### `HardwareReports.handleApprove()`

[src/pages/HardwareReports.jsx:381](../src/pages/HardwareReports.jsx#L381)

**รูปแบบในซอร์ส:** `async (auditId) =>`

- **Input:** auditId
- **Process:** เรียก approveHardwarePendingReport; สำเร็จตัด Audit นั้นจากคิวใน state ส่ง event และข้อความแจ้ง; ไม่ลบประวัติจากคำสั่งนี้
- **Output:** คิวรอตรวจสอบที่เหลือ

**เรียก/เชื่อมโยง:** [`approveHardwarePendingReport()`](10-api-services.md#fn-approvehardwarependingreport)

<a id="fn-hardwarereports-openhistorypopup"></a>

### `HardwareReports.openHistoryPopup()`

[src/pages/HardwareReports.jsx:397](../src/pages/HardwareReports.jsx#L397)

**รูปแบบในซอร์ส:** `async (computer) =>`

- **Input:** ข้อมูลเครื่อง
- **Process:** ตั้ง popup ใหม่และล้างรายการเก่า แล้วเริ่ม loadHistoryPopup ของเครื่องนั้น
- **Output:** เปิดประวัติเครื่องที่เลือก

**เรียก/เชื่อมโยง:** [`HardwareReports.loadHistoryPopup()`](#fn-hardwarereports-loadhistorypopup)

<a id="fn-hardwarereports-handledeletehistory"></a>

### `HardwareReports.handleDeleteHistory()`

[src/pages/HardwareReports.jsx:402](../src/pages/HardwareReports.jsx#L402)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; อ่าน historyDeleteTarget และ popup ปัจจุบัน
- **Process:** ตรวจว่าไม่ active ประเภทตรงและ canDeleteHistory ก่อน API; สำเร็จตัดประวัติใน popup ปรับ offset ส่ง event และโหลดคิวใหม่
- **Output:** ผลลบประวัติตามเงื่อนไข API

**เรียก/เชื่อมโยง:** [`deleteHardwareHistory()`](10-api-services.md#fn-deletehardwarehistory), [`HardwareReports.loadPending()`](#fn-hardwarereports-loadpending)

<a id="fn-hardwarereports-switchview"></a>

### `HardwareReports.switchView()`

[src/pages/HardwareReports.jsx:432](../src/pages/HardwareReports.jsx#L432)

**รูปแบบในซอร์ส:** `(nextView) =>`

- **Input:** ชื่อมุมมอง
- **Process:** เปลี่ยนคิว/ประวัติและรีเซ็ตคำค้นหากับหน้าประวัติ
- **Output:** มุมมองรายงานใหม่

[กลับสารบัญ](00-index.md)
