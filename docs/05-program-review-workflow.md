# 05 — คิวตรวจสอบโปรแกรม

[สารบัญ](00-index.md)

## จากคิวไปสู่การตัดสินใจ

`ProgramsReports` เป็นเจ้าของ state มุมมอง คำค้นหา รายการคิว โปรแกรมที่เปิด และเครื่องที่เลือก; `ProgramsReviewQueue` แสดงข้อมูลและส่ง callback; `ProgramDetailsDrawer` เปิดการตัดสินใจและเรียก API ของคำสั่งอนุญาต/บังคับ ก่อนแจ้งผลกลับเจ้าของหน้า

คิวใช้ `/audit/program-page` รวมรายการกับจำนวนในคำขอเดียว ค้นหาหน่วง 400 ms และแบ่งหน้าที่ Backend ครั้งละ 5 รายการ เมื่อเปลี่ยนคำค้นหา/หน้า มี AbortController ป้องกันการใช้ผลคำขอเดิม

## 6 มุมมอง

| มุมมอง | ค่าใน PROGRAM_REPORT_VIEWS | ส่วนแสดงผล |
|---|---|---|
| คิวรอตรวจสอบ | review | ProgramsReviewQueue และ ProgramDetailsDrawer |
| โปรแกรมที่ใช้ได้ทุกเครื่อง | all-computers | RequiredInstallProgramList: requiredInstall=false |
| บังคับติดตั้งทุกเครื่อง | required-install | RequiredInstallProgramList: requiredInstall=true |
| โปรแกรมที่ใช้ได้เฉพาะเครื่อง | specific-computers | SpecificComputersProgramList |
| โปรแกรมทั้งหมด | master-programs | MasterProgramSelectionList |
| ยกเลิกการใช้งาน | expired-programs | ExpiredProgramsList |

## ความหมายข้อมูลที่หน้าใช้

| ค่า | ความหมาย |
|---|---|
| flag 0 | ใช้ได้ทุกเครื่อง ไม่บังคับติดตั้ง |
| flag 1 | ใช้ได้ทุกเครื่อง และบังคับติดตั้งทุกเครื่อง |
| flag 2 | ใช้ได้เฉพาะเครื่องที่ได้รับสิทธิ์ |
| flag 3 | ไม่อนุญาตให้ใช้งาน; ป้ายบางรายการใช้คำว่า ต้องตรวจสอบ |
| is_expired=1 | ยกเลิกการใช้งาน; เป็นคนละฟิลด์กับ flag |
| violation_type 1 | ต้องติดตั้งเพิ่ม |
| violation_type 2 | รออนุมัติรายเครื่อง |
| violation_type 3 | ไม่อนุญาตให้ใช้งาน |
| violation_type 4 | ยกเลิกการใช้งาน |
| violation_type 5 | เปลี่ยน RAM/SSD; แสดงในหน้ารายงานฮาร์ดแวร์ |

Frontend แปลงข้อมูลเพื่อแสดงผลและส่ง ID ที่เลือก; การจับกลุ่มชื่อโปรแกรมข้ามเวอร์ชัน การเลือกนโยบาย และการสร้าง Audit อยู่ที่ Backend ชื่อบนหน้ารับจากชื่อเต็มในข้อมูล API

`activeComputerCount` ของคิวใช้ชื่อเครื่องที่ไม่ซ้ำในรายการที่โหลดอยู่ จึงไม่ใช่จำนวนเครื่องทั้งองค์กร คำสั่งถอน/ลบรายการใน parent เป็นการปรับ state หลัง dialog เรียก API สำเร็จ ไม่ใช่คำสั่งเขียนซ้ำอีกครั้ง

## ไฟล์ในส่วนนี้

- [`src/pages/components/programsReportConstants.js`](#module-src-pages-components-programsreportconstants-js)
- [`src/pages/components/ProgramsReportNavigation.jsx`](#module-src-pages-components-programsreportnavigation-jsx)
- [`src/pages/components/programsReportTheme.js`](#module-src-pages-components-programsreporttheme-js)
- [`src/pages/components/ProgramsReviewQueue.jsx`](#module-src-pages-components-programsreviewqueue-jsx)
- [`src/pages/ProgramsReports.jsx`](#module-src-pages-programsreports-jsx)

<a id="module-src-pages-components-programsreportconstants-js"></a>

## src/pages/components/programsReportConstants.js

[src/pages/components/programsReportConstants.js](../src/pages/components/programsReportConstants.js)

ค่าคงที่ PROGRAM_REPORT_VIEWS ของ 6 มุมมอง ใช้เทียบ state และเลือก component

<a id="module-src-pages-components-programsreportnavigation-jsx"></a>

## src/pages/components/ProgramsReportNavigation.jsx

[src/pages/components/ProgramsReportNavigation.jsx](../src/pages/components/ProgramsReportNavigation.jsx)

**เชื่อมกับ:** [`./programsReportTheme`](#module-src-pages-components-programsreporttheme-js), [`./programsReportConstants`](#module-src-pages-components-programsreportconstants-js)

**ไลบรารี:** `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`ProgramsReportNavigation()`](#fn-programsreportnavigation)

<a id="fn-programsreportnavigation"></a>

### `ProgramsReportNavigation()`

[src/pages/components/ProgramsReportNavigation.jsx:11](../src/pages/components/ProgramsReportNavigation.jsx#L11)

**รูปแบบในซอร์ส:** `function ProgramsReportNavigation({ view, onChange, pendingCount })`

- **Input:** view, onChange และจำนวนคิว
- **Process:** แสดงปุ่มเลือก 6 มุมมองและป้ายจำนวน; ส่งมุมมองที่เลือกกลับผู้เรียก
- **Output:** แถบนำทางใน Programs Reports

<a id="module-src-pages-components-programsreporttheme-js"></a>

## src/pages/components/programsReportTheme.js

[src/pages/components/programsReportTheme.js](../src/pages/components/programsReportTheme.js)

COLORS และ PANEL_SX เป็นค่ารูปแบบร่วม; formatter ใช้ utility วันเวลา

**เชื่อมกับ:** [`../../utilities/dateTime`](11-cache-and-datetime.md#module-src-utilities-datetime-js)

**ฟังก์ชัน:** [`formatProgramsReportDateTime()`](#fn-formatprogramsreportdatetime)

<a id="fn-formatprogramsreportdatetime"></a>

### `formatProgramsReportDateTime()`

[src/pages/components/programsReportTheme.js:26](../src/pages/components/programsReportTheme.js#L26)

**รูปแบบในซอร์ส:** `function formatProgramsReportDateTime(value)`

- **Input:** value วันเวลา
- **Process:** เรียก formatDatabaseDateTime เป็นจุดจัดรูปแบบร่วมของหน้าโปรแกรม
- **Output:** ข้อความวันเวลา

**เรียก/เชื่อมโยง:** [`formatDatabaseDateTime()`](11-cache-and-datetime.md#fn-formatdatabasedatetime)

<a id="module-src-pages-components-programsreviewqueue-jsx"></a>

## src/pages/components/ProgramsReviewQueue.jsx

[src/pages/components/ProgramsReviewQueue.jsx](../src/pages/components/ProgramsReviewQueue.jsx)

**เชื่อมกับ:** [`./programsReportTheme`](#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`ProgramAuditStatus()`](#fn-programauditstatus), [`SummaryCard()`](#fn-summarycard), [`ProgramsReviewQueue()`](#fn-programsreviewqueue), [`ProgramsReviewQueue.handleRowKeyDown()`](#fn-programsreviewqueue-handlerowkeydown)

<a id="fn-programauditstatus"></a>

### `ProgramAuditStatus()`

[src/pages/components/ProgramsReviewQueue.jsx:40](../src/pages/components/ProgramsReviewQueue.jsx#L40)

**รูปแบบในซอร์ส:** `function ProgramAuditStatus({ program })`

- **Input:** program และสถานะที่เกี่ยวข้อง
- **Process:** แปลง violationType 1–4 เป็นป้ายข้อความและสี; มี fallback จากสถานะยกเลิกใช้งาน
- **Output:** ป้ายสถานะ Audit

<a id="fn-summarycard"></a>

### `SummaryCard()`

[src/pages/components/ProgramsReviewQueue.jsx:66](../src/pages/components/ProgramsReviewQueue.jsx#L66)

**รูปแบบในซอร์ส:** `function SummaryCard({ icon, value, label, detail, color, background })`

- **Input:** label, value, icon และรูปแบบตาม props
- **Process:** แสดงตัวเลขสรุปที่ผู้เรียกคำนวณมาแล้ว
- **Output:** ส่วนแสดงจำนวนสรุป

<a id="fn-programsreviewqueue"></a>

### `ProgramsReviewQueue()`

[src/pages/components/ProgramsReviewQueue.jsx:92](../src/pages/components/ProgramsReviewQueue.jsx#L92)

**รูปแบบในซอร์ส:** `function ProgramsReviewQueue({ activeComputerCount, activeFindingCount, currentPage, isLoading, loadError, onOpenProgram, onPageChange, onPageSizeChange, onSearchChange, pageSize, search, totalItems, visibleGroups, violationTypeFilter, onViolationTypeChange, })`

- **Input:** รายการ คำค้นหา ตัวกรอง การแบ่งหน้า และ callback
- **Process:** แสดงตารางคิวพร้อมเครื่องที่เกี่ยวข้อง; ส่งการค้นหา เปลี่ยนหน้า และเปิดรายละเอียดให้ผู้เรียก
- **Output:** คิวพิจารณาโปรแกรม; ไม่มีคำขอ API ภายใน

**เรียก/เชื่อมโยง:** [`ProgramsReviewQueue.handleRowKeyDown()`](#fn-programsreviewqueue-handlerowkeydown), [`formatProgramsReportDateTime()`](#fn-formatprogramsreportdatetime)

<a id="fn-programsreviewqueue-handlerowkeydown"></a>

### `ProgramsReviewQueue.handleRowKeyDown()`

[src/pages/components/ProgramsReviewQueue.jsx:118](../src/pages/components/ProgramsReviewQueue.jsx#L118)

**รูปแบบในซอร์ส:** `(event, group) =>`

- **Input:** event แป้นพิมพ์และ program
- **Process:** เมื่อไม่กำลังโหลดและกด Enter หรือ Space ให้เปิดโปรแกรมผ่าน callback
- **Output:** รองรับเปิดรายละเอียดด้วยแป้นพิมพ์

<a id="module-src-pages-programsreports-jsx"></a>

## src/pages/ProgramsReports.jsx

[src/pages/ProgramsReports.jsx](../src/pages/ProgramsReports.jsx)

**เชื่อมกับ:** [`../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`../services/cachedRequests`](11-cache-and-datetime.md#module-src-services-cachedrequests-js), [`./components/ProgramsReportNavigation`](#module-src-pages-components-programsreportnavigation-jsx), [`./components/ProgramsReviewQueue`](#module-src-pages-components-programsreviewqueue-jsx), [`./components/ProgramDetailsDrawer`](07-program-actions.md#module-src-pages-components-programdetailsdrawer-jsx), [`./components/ProgramSpecificPermissionDialog`](07-program-actions.md#module-src-pages-components-programspecificpermissiondialog-jsx), [`./components/ProgramPermissionLists`](06-program-lists-and-selection.md#module-src-pages-components-programpermissionlists-jsx), [`./components/RequiredInstallProgramList`](06-program-lists-and-selection.md#module-src-pages-components-requiredinstallprogramlist-jsx), [`./components/ProgramMasterLists`](06-program-lists-and-selection.md#module-src-pages-components-programmasterlists-jsx), [`./components/MasterProgramSelectionList`](06-program-lists-and-selection.md#module-src-pages-components-masterprogramselectionlist-jsx), [`./components/ProgramsReportActionDialogs`](07-program-actions.md#module-src-pages-components-programsreportactiondialogs-jsx), [`./components/programsReportTheme`](#module-src-pages-components-programsreporttheme-js), [`./components/programsReportConstants`](#module-src-pages-components-programsreportconstants-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`normalizeProgramReports()`](#fn-normalizeprogramreports), [`ProgramsReports()`](#fn-programsreports), [`ProgramsReports.loadTotalPrograms()`](#fn-programsreports-loadtotalprograms), [`ProgramsReports.refreshProgramReports()`](#fn-programsreports-refreshprogramreports), [`ProgramsReports.loadPrograms()`](#fn-programsreports-loadprograms), [`ProgramsReports.closeDetail()`](#fn-programsreports-closedetail), [`ProgramsReports.openDetail()`](#fn-programsreports-opendetail), [`ProgramsReports.removePendingComputers()`](#fn-programsreports-removependingcomputers), [`ProgramsReports.allowAllComputers()`](#fn-programsreports-allowallcomputers), [`ProgramsReports.requireAllComputers()`](#fn-programsreports-requireallcomputers), [`ProgramsReports.openSpecificComputerStep()`](#fn-programsreports-openspecificcomputerstep), [`ProgramsReports.toggleComputer()`](#fn-programsreports-togglecomputer), [`ProgramsReports.toggleAllComputers()`](#fn-programsreports-toggleallcomputers), [`ProgramsReports.saveSpecificComputers()`](#fn-programsreports-savespecificcomputers), [`ProgramsReports.confirmRevoke()`](#fn-programsreports-confirmrevoke), [`ProgramsReports.confirmRemoveProgramAudit()`](#fn-programsreports-confirmremoveprogramaudit)

<a id="fn-normalizeprogramreports"></a>

### `normalizeProgramReports()`

[src/pages/ProgramsReports.jsx:29](../src/pages/ProgramsReports.jsx#L29)

**รูปแบบในซอร์ส:** `function normalizeProgramReports(reports)`

- **Input:** แถวรายงานจาก Backend
- **Process:** แปลงชื่อฟิลด์ snake_case เป็นรูปแบบที่ component ใช้; จัดตัวเลข boolean และข้อมูลเครื่องโดยคงการจัดกลุ่มจาก Backend
- **Output:** array โปรแกรมและเครื่องพร้อมแสดง

<a id="fn-programsreports"></a>

### `ProgramsReports()`

[src/pages/ProgramsReports.jsx:46](../src/pages/ProgramsReports.jsx#L46)

**รูปแบบในซอร์ส:** `function ProgramsReports()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ควบคุม 6 มุมมอง คำค้นหา คิวรายงาน และขั้นตอนพิจารณาสิทธิ์; โหลดคิวเมื่ออยู่มุมมอง review โดยหน่วงคำค้นหา 400 ms
- **Output:** หน้า Programs Reports และ dialog ที่เกี่ยวข้อง

**เรียก/เชื่อมโยง:** [`ProgramsReports.loadTotalPrograms()`](#fn-programsreports-loadtotalprograms), [`ProgramsReports.loadPrograms()`](#fn-programsreports-loadprograms)

<a id="fn-programsreports-loadtotalprograms"></a>

### `ProgramsReports.loadTotalPrograms()`

[src/pages/ProgramsReports.jsx:76](../src/pages/ProgramsReports.jsx#L76)

**รูปแบบในซอร์ส:** `async function loadTotalPrograms()`

- **Input:** AbortSignal ของ effect
- **Process:** อ่าน getProgramAuditPage เพื่อรับจำนวนรวมของคิว
- **Output:** totalPrograms สำหรับสรุปจำนวน

**เรียก/เชื่อมโยง:** [`getProgramAuditPage()`](10-api-services.md#fn-getprogramauditpage)

<a id="fn-programsreports-refreshprogramreports"></a>

### `ProgramsReports.refreshProgramReports()`

[src/pages/ProgramsReports.jsx:97](../src/pages/ProgramsReports.jsx#L97)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** event program-status-changed
- **Process:** ล้าง cache หมวด programs และเพิ่ม refreshVersion
- **Output:** effect โหลดรายงานใหม่

**เรียก/เชื่อมโยง:** [`invalidateReads()`](11-cache-and-datetime.md#fn-invalidatereads)

<a id="fn-programsreports-loadprograms"></a>

### `ProgramsReports.loadPrograms()`

[src/pages/ProgramsReports.jsx:110](../src/pages/ProgramsReports.jsx#L110)

**รูปแบบในซอร์ส:** `async function loadPrograms()`

- **Input:** AbortSignal และ state หน้า/คำค้นหา/ประเภท Audit
- **Process:** อ่าน getProgramAuditPage ด้วย limit 5 และ offset; ตรวจ items/total แปลงรายการและปรับหน้าหากเกินหน้าสุดท้าย
- **Output:** รายการคิว จำนวน และสถานะโหลด

**เรียก/เชื่อมโยง:** [`getProgramAuditPage()`](10-api-services.md#fn-getprogramauditpage), [`normalizeProgramReports()`](#fn-normalizeprogramreports)

<a id="fn-programsreports-closedetail"></a>

### `ProgramsReports.closeDetail()`

[src/pages/ProgramsReports.jsx:180](../src/pages/ProgramsReports.jsx#L180)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ล้างโปรแกรมที่เลือก ขั้นตอนรายละเอียด เครื่องที่เลือก และ dialog ประกอบ
- **Output:** ปิดรายละเอียดพร้อมรีเซ็ต state

<a id="fn-programsreports-opendetail"></a>

### `ProgramsReports.openDetail()`

[src/pages/ProgramsReports.jsx:187](../src/pages/ProgramsReports.jsx#L187)

**รูปแบบในซอร์ส:** `(program) =>`

- **Input:** program จากแถวคิว
- **Process:** เก็บโปรแกรมที่เลือกและเริ่มหน้ารายละเอียดพร้อมล้างการเลือกเดิม
- **Output:** เปิด drawer รายละเอียด

<a id="fn-programsreports-removependingcomputers"></a>

### `ProgramsReports.removePendingComputers()`

[src/pages/ProgramsReports.jsx:193](../src/pages/ProgramsReports.jsx#L193)

**รูปแบบในซอร์ส:** `(programId, computerNames) =>`

- **Input:** programId และรายชื่อเครื่อง
- **Process:** ตัดเครื่องที่ตรงเงื่อนไขออกจากคิวใน state; ถ้าโปรแกรมไม่เหลือเครื่องให้ตัดรายการโปรแกรมออก
- **Output:** คิวในหน่วยความจำที่เหลือ

<a id="fn-programsreports-allowallcomputers"></a>

### `ProgramsReports.allowAllComputers()`

[src/pages/ProgramsReports.jsx:210](../src/pages/ProgramsReports.jsx#L210)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** โปรแกรมหลังคำสั่ง API ใน drawer สำเร็จ
- **Process:** ปรับรายการอนุญาตและคิวใน state; ล้าง cache แจ้ง event ปิด drawer เปลี่ยนมุมมองและแสดงผลสำเร็จ
- **Output:** หน้าจอสอดคล้องกับผลอนุญาตโดยไม่บังคับติดตั้ง

**เรียก/เชื่อมโยง:** [`ProgramsReports.removePendingComputers()`](#fn-programsreports-removependingcomputers), [`invalidateReads()`](11-cache-and-datetime.md#fn-invalidatereads), [`ProgramsReports.closeDetail()`](#fn-programsreports-closedetail)

<a id="fn-programsreports-requireallcomputers"></a>

### `ProgramsReports.requireAllComputers()`

[src/pages/ProgramsReports.jsx:230](../src/pages/ProgramsReports.jsx#L230)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** โปรแกรมหลังคำสั่ง API ใน drawer สำเร็จ
- **Process:** ล้าง cache แจ้ง event ปิดรายละเอียดและย้ายไปมุมมองบังคับติดตั้ง
- **Output:** หน้าจอหลังเปลี่ยนนโยบายเป็นบังคับติดตั้ง

**เรียก/เชื่อมโยง:** [`invalidateReads()`](11-cache-and-datetime.md#fn-invalidatereads), [`ProgramsReports.closeDetail()`](#fn-programsreports-closedetail)

<a id="fn-programsreports-openspecificcomputerstep"></a>

### `ProgramsReports.openSpecificComputerStep()`

[src/pages/ProgramsReports.jsx:239](../src/pages/ProgramsReports.jsx#L239)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้โปรแกรมที่เลือก
- **Process:** เปลี่ยนขั้นตอนเป็นเลือกเครื่อง; หากมีเครื่องเดียวเลือกให้เริ่มต้น
- **Output:** หน้าต่างกำหนดสิทธิ์รายเครื่อง

<a id="fn-programsreports-togglecomputer"></a>

### `ProgramsReports.toggleComputer()`

[src/pages/ProgramsReports.jsx:250](../src/pages/ProgramsReports.jsx#L250)

**รูปแบบในซอร์ส:** `(computerName) =>`

- **Input:** ชื่อเครื่อง
- **Process:** คัดลอก Set แล้วเพิ่มหรือลบชื่อเครื่องนั้น
- **Output:** selectedComputers ชุดใหม่

<a id="fn-programsreports-toggleallcomputers"></a>

### `ProgramsReports.toggleAllComputers()`

[src/pages/ProgramsReports.jsx:261](../src/pages/ProgramsReports.jsx#L261)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้เครื่องของโปรแกรมที่เลือก
- **Process:** หากเลือกครบแล้วล้างทั้งหมด มิฉะนั้นสร้าง Set ของทุกเครื่องในรายการ
- **Output:** เลือกหรือยกเลิกเลือกเครื่องทั้งหมด

<a id="fn-programsreports-savespecificcomputers"></a>

### `ProgramsReports.saveSpecificComputers()`

[src/pages/ProgramsReports.jsx:271](../src/pages/ProgramsReports.jsx#L271)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** โปรแกรมและ Set เครื่องที่เลือก
- **Process:** POST สิทธิ์ผ่าน insertProgramPrivilegesByComputer; สำเร็จจึงปรับคิว/รายการสิทธิ์ ล้าง cache แจ้ง event และปิด; ผิดพลาดแสดงข้อความ
- **Output:** ผลกำหนดสิทธิ์และ state ใหม่เมื่อสำเร็จ

**เรียก/เชื่อมโยง:** [`insertProgramPrivilegesByComputer()`](10-api-services.md#fn-insertprogramprivilegesbycomputer), [`ProgramsReports.removePendingComputers()`](#fn-programsreports-removependingcomputers), [`invalidateReads()`](11-cache-and-datetime.md#fn-invalidatereads), [`ProgramsReports.closeDetail()`](#fn-programsreports-closedetail)

<a id="fn-programsreports-confirmrevoke"></a>

### `ProgramsReports.confirmRevoke()`

[src/pages/ProgramsReports.jsx:319](../src/pages/ProgramsReports.jsx#L319)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** เป้าหมายที่ dialog ถอนสิทธิ์ดำเนินการสำเร็จแล้ว
- **Process:** ตัดสิทธิ์ใน state และจัดเครื่องกลับคิวรออนุมัติ; ปรับจำนวน ล้าง cache และส่ง event
- **Output:** รายการบนหน้าเปลี่ยนหลังถอนสิทธิ์

**เรียก/เชื่อมโยง:** [`invalidateReads()`](11-cache-and-datetime.md#fn-invalidatereads)

<a id="fn-programsreports-confirmremoveprogramaudit"></a>

### `ProgramsReports.confirmRemoveProgramAudit()`

[src/pages/ProgramsReports.jsx:373](../src/pages/ProgramsReports.jsx#L373)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** โปรแกรมที่ dialog ลบ Audit สำเร็จแล้ว
- **Process:** เอารายการคิวออก ปรับรายการที่เกี่ยวข้อง ล้าง cache ส่ง event และปิดรายละเอียด
- **Output:** คิวบนหน้าอัปเดตหลังลบรายการ

**เรียก/เชื่อมโยง:** [`invalidateReads()`](11-cache-and-datetime.md#fn-invalidatereads), [`ProgramsReports.removePendingComputers()`](#fn-programsreports-removependingcomputers), [`ProgramsReports.closeDetail()`](#fn-programsreports-closedetail)

[กลับสารบัญ](00-index.md)
