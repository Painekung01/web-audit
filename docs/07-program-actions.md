# 07 — คำสั่งเปลี่ยนสิทธิ์และหน้าต่างยืนยัน

[สารบัญ](00-index.md)

## ลำดับคำสั่งที่เปลี่ยนข้อมูล

เลือกเป้าหมาย → เปิดยืนยัน → ตั้ง busy/กันกดซ้ำ → เรียก service → สำเร็จจึงล้าง cache และส่ง event/ปรับรายการ → แสดงผล หากล้มเหลวเก็บข้อความและรายการที่ยังต้องทำ

ข้อความยืนยันระบุผลกับโปรแกรมกลุ่มเดียวกันต่างเวอร์ชัน ขอบเขตสมาชิกกลุ่มและนโยบายที่ใช้จริงตัดสินใน Backend ไม่ได้เลือกจากแถวที่มองเห็นบนเว็บอย่างเดียว

## คำสั่งใน batch dialog

| action | service / พฤติกรรม |
|---|---|
| allow | allowProgramForAllComputers — ใช้ได้ทุกเครื่อง ไม่บังคับ |
| require | requireProgramOnAllComputers — บังคับติดตั้งทุกเครื่อง |
| specific | insertProgramPrivilegesByComputer — programId กับ serialNumbers ที่เลือก |
| disallow | sourceFlag=2 ใช้ถอนสิทธิ์รายเครื่องทั้งหมด; กรณีอื่นถอนสิทธิ์ทุกเครื่อง |
| revokeAll / revoke | ถอนสิทธิ์ตามโหมดที่ action กำหนด |
| expire | expireProgram — ยกเลิกใช้งาน |
| activate | activateProgram — กลับไปใช้งาน |

`runSpecificProgramBatch` ทำงานตามลำดับทีละโปรแกรม ใช้ `programIds` ที่ API ส่งกลับลดคำสั่งซ้ำในกลุ่ม เมื่อสำเร็จบางรายการ UI เก็บเฉพาะที่ล้มเหลวไว้ลองใหม่ ผลสำเร็จก่อนหน้าไม่ได้ rollback เป็นทั้งชุด

Audit ประเภท 1 ใน drawer คงตัวเลือก “ลบออกจากรายการ” ตามซอร์ส และไม่เปิดตัวเลือกเปลี่ยนสิทธิ์แบบรายการทั่วไป การลบรายการนี้ไม่ใช่การสั่งติดตั้งหรือถอนโปรแกรมออกจากเครื่อง

## ตัวเลือกเครื่องที่มีหลายรายการ

`ProgramSpecificPermissionDialog` ใช้รายการแบบ virtualized: ความสูงแถว 58 px พื้นที่แสดงสูงสุด 290 px และเผื่อขอบบน/ล่าง 3 แถว วาดเฉพาะช่วงที่เห็น ลดจำนวน DOM; รายการเครื่องและการเลือกยังอยู่ครบใน state ไม่ได้ตัดสิทธิ์ของเครื่องนอกจอ

## ไฟล์ในส่วนนี้

- [`src/pages/components/ProgramDetailsDrawer.jsx`](#module-src-pages-components-programdetailsdrawer-jsx)
- [`src/pages/components/ProgramExpirationAction.jsx`](#module-src-pages-components-programexpirationaction-jsx)
- [`src/pages/components/ProgramSpecificPermissionDialog.jsx`](#module-src-pages-components-programspecificpermissiondialog-jsx)
- [`src/pages/components/ProgramsReportActionDialogs.jsx`](#module-src-pages-components-programsreportactiondialogs-jsx)
- [`src/pages/components/specificProgramBatch.js`](#module-src-pages-components-specificprogrambatch-js)
- [`src/pages/components/SpecificProgramsBatchDialog.jsx`](#module-src-pages-components-specificprogramsbatchdialog-jsx)

<a id="module-src-pages-components-programdetailsdrawer-jsx"></a>

## src/pages/components/ProgramDetailsDrawer.jsx

[src/pages/components/ProgramDetailsDrawer.jsx](../src/pages/components/ProgramDetailsDrawer.jsx)

**เชื่อมกับ:** [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js), [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./ProgramExpirationAction`](#module-src-pages-components-programexpirationaction-jsx)

**ไลบรารี:** `@mui/material`, `react`, `@mui/icons-material`

**ฟังก์ชัน:** [`DecisionCard()`](#fn-decisioncard), [`ProgramComputerPreview()`](#fn-programcomputerpreview), [`ProgramDetailsDrawer()`](#fn-programdetailsdrawer), [`ProgramDetailsDrawer.openAllowAllConfirm()`](#fn-programdetailsdrawer-openallowallconfirm), [`ProgramDetailsDrawer.closeAllowAllConfirm()`](#fn-programdetailsdrawer-closeallowallconfirm), [`ProgramDetailsDrawer.handleAllowAllComputers()`](#fn-programdetailsdrawer-handleallowallcomputers), [`ProgramDetailsDrawer.handleRequireAllComputers()`](#fn-programdetailsdrawer-handlerequireallcomputers)

<a id="fn-decisioncard"></a>

### `DecisionCard()`

[src/pages/components/ProgramDetailsDrawer.jsx:9](../src/pages/components/ProgramDetailsDrawer.jsx#L9)

**รูปแบบในซอร์ส:** `function DecisionCard({ title, detail, danger = false, onClick })`

- **Input:** title, detail, danger และ onClick
- **Process:** จัดปุ่มตัวเลือกการตัดสินใจพร้อมหัวข้อและคำอธิบาย
- **Output:** ปุ่มคำสั่งภายใน drawer

<a id="fn-programcomputerpreview"></a>

### `ProgramComputerPreview()`

[src/pages/components/ProgramDetailsDrawer.jsx:43](../src/pages/components/ProgramDetailsDrawer.jsx#L43)

**รูปแบบในซอร์ส:** `function ProgramComputerPreview({ computers })`

- **Input:** computers
- **Process:** แสดงเครื่องที่เกี่ยวข้องและเวลาที่พบจากข้อมูลที่รับมา
- **Output:** ตารางย่อยเครื่องของโปรแกรม

**เรียก/เชื่อมโยง:** [`formatProgramsReportDateTime()`](05-program-review-workflow.md#fn-formatprogramsreportdatetime)

<a id="fn-programdetailsdrawer"></a>

### `ProgramDetailsDrawer()`

[src/pages/components/ProgramDetailsDrawer.jsx:97](../src/pages/components/ProgramDetailsDrawer.jsx#L97)

**รูปแบบในซอร์ส:** `function ProgramDetailsDrawer({ onAllowAllComputers, onRequireAllComputers, onChooseSpecificComputers, onClose, onKeepNotAllowed, open, program, })`

- **Input:** program, open และ callback ของแต่ละคำสั่ง
- **Process:** แสดงรายละเอียดคิวและตัวเลือกสิทธิ์; Audit ประเภท 1 แสดงเฉพาะลบออกจากรายการ; ประเภทอื่นจึงมีตัวเลือกเปลี่ยนสิทธิ์
- **Output:** drawer และ dialog ยืนยันอนุญาต/บังคับติดตั้ง

<a id="fn-programdetailsdrawer-openallowallconfirm"></a>

### `ProgramDetailsDrawer.openAllowAllConfirm()`

[src/pages/components/ProgramDetailsDrawer.jsx:114](../src/pages/components/ProgramDetailsDrawer.jsx#L114)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เมื่อมีโปรแกรมและไม่กำลังอนุญาต ให้ล้าง error และเปิดยืนยัน
- **Output:** เปิด dialog อนุญาตทุกเครื่อง

<a id="fn-programdetailsdrawer-closeallowallconfirm"></a>

### `ProgramDetailsDrawer.closeAllowAllConfirm()`

[src/pages/components/ProgramDetailsDrawer.jsx:120](../src/pages/components/ProgramDetailsDrawer.jsx#L120)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ไม่ปิดขณะกำลังอนุญาต; กรณีว่างปิดและล้าง error
- **Output:** ปิด dialog

<a id="fn-programdetailsdrawer-handleallowallcomputers"></a>

### `ProgramDetailsDrawer.handleAllowAllComputers()`

[src/pages/components/ProgramDetailsDrawer.jsx:126](../src/pages/components/ProgramDetailsDrawer.jsx#L126)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ program.programId
- **Process:** เรียก allowProgramForAllComputers ก่อน callback ผู้เรียก; จัด busy/error และปิดยืนยันเมื่อสำเร็จ
- **Output:** ผล API อนุญาตและการแจ้งเจ้าของหน้า

**เรียก/เชื่อมโยง:** [`allowProgramForAllComputers()`](10-api-services.md#fn-allowprogramforallcomputers)

<a id="fn-programdetailsdrawer-handlerequireallcomputers"></a>

### `ProgramDetailsDrawer.handleRequireAllComputers()`

[src/pages/components/ProgramDetailsDrawer.jsx:143](../src/pages/components/ProgramDetailsDrawer.jsx#L143)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ program.programId
- **Process:** เรียก requireProgramOnAllComputers ก่อน callback ผู้เรียก; จัด busy/error ของคำสั่งบังคับ
- **Output:** ผล API บังคับติดตั้งและการแจ้งเจ้าของหน้า

**เรียก/เชื่อมโยง:** [`requireProgramOnAllComputers()`](10-api-services.md#fn-requireprogramonallcomputers)

<a id="module-src-pages-components-programexpirationaction-jsx"></a>

## src/pages/components/ProgramExpirationAction.jsx

[src/pages/components/ProgramExpirationAction.jsx](../src/pages/components/ProgramExpirationAction.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js)

**ไลบรารี:** `react`, `@mui/icons-material`, `@mui/material`

**ฟังก์ชัน:** [`ProgramExpirationAction()`](#fn-programexpirationaction), [`ProgramExpirationAction.handleOpen()`](#fn-programexpirationaction-handleopen), [`ProgramExpirationAction.handleClose()`](#fn-programexpirationaction-handleclose), [`ProgramExpirationAction.handleStatusChange()`](#fn-programexpirationaction-handlestatuschange)

<a id="fn-programexpirationaction"></a>

### `ProgramExpirationAction()`

[src/pages/components/ProgramExpirationAction.jsx:7](../src/pages/components/ProgramExpirationAction.jsx#L7)

**รูปแบบในซอร์ส:** `function ProgramExpirationAction({ detail, fullWidth = false, isExpired, onExpired, programId, variant = "button" })`

- **Input:** programId, isExpired, detail, fullWidth, variant และ onExpired
- **Process:** คำนวณ isInactive จาก Number(isExpired) === 1 แล้วเลือกคำสั่งยกเลิกใช้งาน/กลับไปใช้งานพร้อม dialog
- **Output:** ปุ่มและหน้าต่างยืนยันสถานะใช้งาน

<a id="fn-programexpirationaction-handleopen"></a>

### `ProgramExpirationAction.handleOpen()`

[src/pages/components/ProgramExpirationAction.jsx:16](../src/pages/components/ProgramExpirationAction.jsx#L16)

**รูปแบบในซอร์ส:** `(event) =>`

- **Input:** event คลิก
- **Process:** หยุด propagation ล้าง error แล้วเปิด dialog
- **Output:** สถานะเปิดยืนยัน

<a id="fn-programexpirationaction-handleclose"></a>

### `ProgramExpirationAction.handleClose()`

[src/pages/components/ProgramExpirationAction.jsx:22](../src/pages/components/ProgramExpirationAction.jsx#L22)

**รูปแบบในซอร์ส:** `(event) =>`

- **Input:** event ซึ่งอาจไม่มี
- **Process:** หยุด propagation เมื่อมี event; ปิดหน้าต่างได้เมื่อไม่กำลังส่งคำสั่ง
- **Output:** สถานะปิดยืนยัน

<a id="fn-programexpirationaction-handlestatuschange"></a>

### `ProgramExpirationAction.handleStatusChange()`

[src/pages/components/ProgramExpirationAction.jsx:27](../src/pages/components/ProgramExpirationAction.jsx#L27)

**รูปแบบในซอร์ส:** `async (event) =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ isInactive
- **Process:** isInactive เลือก activateProgram มิฉะนั้น expireProgram; สำเร็จส่ง event ปิดและเรียก callback; ข้อผิดพลาดคง dialog พร้อมข้อความ
- **Output:** สถานะใช้งานที่ Backend ตอบและผลบนหน้า

<a id="module-src-pages-components-programspecificpermissiondialog-jsx"></a>

## src/pages/components/ProgramSpecificPermissionDialog.jsx

[src/pages/components/ProgramSpecificPermissionDialog.jsx](../src/pages/components/ProgramSpecificPermissionDialog.jsx)

**เชื่อมกับ:** [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`ComputerPermissionRow()`](#fn-computerpermissionrow), [`ComputerPermissionRow.handleChange()`](#fn-computerpermissionrow-handlechange), [`ComputerPermissionList()`](#fn-computerpermissionlist), [`ComputerPermissionList.handleScroll()`](#fn-computerpermissionlist-handlescroll), [`ProgramSpecificPermissionDialog()`](#fn-programspecificpermissiondialog)

<a id="fn-computerpermissionrow"></a>

### `ComputerPermissionRow()`

[src/pages/components/ProgramSpecificPermissionDialog.jsx:19](../src/pages/components/ProgramSpecificPermissionDialog.jsx#L19)

**รูปแบบในซอร์ส:** `function ComputerPermissionRow({ checked, computerName, isFirst, onToggleComputer, })`

- **Input:** checked, computerName, isFirst และ onToggleComputer
- **Process:** แสดงแถวเลือกเครื่อง; memo ลดการวาดซ้ำเมื่อ props ไม่เปลี่ยน
- **Output:** แถว checkbox เครื่อง

<a id="fn-computerpermissionrow-handlechange"></a>

### `ComputerPermissionRow.handleChange()`

[src/pages/components/ProgramSpecificPermissionDialog.jsx:25](../src/pages/components/ProgramSpecificPermissionDialog.jsx#L25)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เรียก onToggleComputer ด้วย computerName
- **Output:** แจ้งเลือก/ยกเลิกเลือกเครื่อง

<a id="fn-computerpermissionlist"></a>

### `ComputerPermissionList()`

[src/pages/components/ProgramSpecificPermissionDialog.jsx:53](../src/pages/components/ProgramSpecificPermissionDialog.jsx#L53)

**รูปแบบในซอร์ส:** `function ComputerPermissionList({ computers, onToggleComputer, selectedComputerNames })`

- **Input:** computers, selectedComputers และ onToggle
- **Process:** วาดเฉพาะแถวที่มองเห็นในพื้นที่เลื่อน โดยแถวสูง 58 px และเผื่อ 3 แถว; ใช้ตำแหน่ง absolute ตามลำดับจริง
- **Output:** รายการเครื่องแบบ virtualized

<a id="fn-computerpermissionlist-handlescroll"></a>

### `ComputerPermissionList.handleScroll()`

[src/pages/components/ProgramSpecificPermissionDialog.jsx:64](../src/pages/components/ProgramSpecificPermissionDialog.jsx#L64)

**รูปแบบในซอร์ส:** `(event) =>`

- **Input:** event พื้นที่เลื่อน
- **Process:** เก็บ scrollTop เพื่อคำนวณช่วงแถวที่ต้องวาด
- **Output:** ตำแหน่งและช่วงแถวที่แสดง

<a id="fn-programspecificpermissiondialog"></a>

### `ProgramSpecificPermissionDialog()`

[src/pages/components/ProgramSpecificPermissionDialog.jsx:108](../src/pages/components/ProgramSpecificPermissionDialog.jsx#L108)

**รูปแบบในซอร์ส:** `function ProgramSpecificPermissionDialog({ onBack, onClose, onSave, onToggleAllComputers, onToggleComputer, open, program, selectedComputerNames, })`

- **Input:** open, program, เครื่องที่เลือก และ callback
- **Process:** ประกอบหน้าต่างเลือกรายเครื่อง เลือกทั้งหมด และบันทึก; การเขียนสิทธิ์อยู่ที่ callback ของ ProgramsReports
- **Output:** dialog เลือกเครื่อง

<a id="module-src-pages-components-programsreportactiondialogs-jsx"></a>

## src/pages/components/ProgramsReportActionDialogs.jsx

[src/pages/components/ProgramsReportActionDialogs.jsx](../src/pages/components/ProgramsReportActionDialogs.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`RemoveProgramAuditDialog()`](#fn-removeprogramauditdialog), [`RemoveProgramAuditDialog.handleClose()`](#fn-removeprogramauditdialog-handleclose), [`RemoveProgramAuditDialog.handleConfirm()`](#fn-removeprogramauditdialog-handleconfirm), [`RevokePermissionDialog()`](#fn-revokepermissiondialog), [`RevokePermissionDialog.handleClose()`](#fn-revokepermissiondialog-handleclose), [`RevokePermissionDialog.handleConfirm()`](#fn-revokepermissiondialog-handleconfirm)

<a id="fn-removeprogramauditdialog"></a>

### `RemoveProgramAuditDialog()`

[src/pages/components/ProgramsReportActionDialogs.jsx:6](../src/pages/components/ProgramsReportActionDialogs.jsx#L6)

**รูปแบบในซอร์ส:** `function RemoveProgramAuditDialog({ onConfirm, onClose, open, program })`

- **Input:** program, open, onClose และ onConfirm
- **Process:** แสดงคำยืนยันลบรายการตรวจสอบพร้อมสถานะส่งคำขอ
- **Output:** dialog ลบ Audit

<a id="fn-removeprogramauditdialog-handleclose"></a>

### `RemoveProgramAuditDialog.handleClose()`

[src/pages/components/ProgramsReportActionDialogs.jsx:12](../src/pages/components/ProgramsReportActionDialogs.jsx#L12)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ปิดได้เฉพาะเมื่อไม่กำลังลบ
- **Output:** สถานะปิด dialog

<a id="fn-removeprogramauditdialog-handleconfirm"></a>

### `RemoveProgramAuditDialog.handleConfirm()`

[src/pages/components/ProgramsReportActionDialogs.jsx:18](../src/pages/components/ProgramsReportActionDialogs.jsx#L18)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ program
- **Process:** เรียก removeProgramAudit; ส่ง violationType 1 เฉพาะรายการต้องติดตั้ง; สำเร็จจึงเรียก onConfirm; ล้มเหลวเก็บ error
- **Output:** ผลลบรายการจาก API

**เรียก/เชื่อมโยง:** [`removeProgramAudit()`](10-api-services.md#fn-removeprogramaudit)

<a id="fn-revokepermissiondialog"></a>

### `RevokePermissionDialog()`

[src/pages/components/ProgramsReportActionDialogs.jsx:78](../src/pages/components/ProgramsReportActionDialogs.jsx#L78)

**รูปแบบในซอร์ส:** `function RevokePermissionDialog({ onConfirm, onClose, open, target })`

- **Input:** target โปรแกรม/เครื่อง และ callback
- **Process:** แสดงการยืนยันถอนสิทธิ์รายเครื่อง
- **Output:** dialog ถอนสิทธิ์

<a id="fn-revokepermissiondialog-handleclose"></a>

### `RevokePermissionDialog.handleClose()`

[src/pages/components/ProgramsReportActionDialogs.jsx:82](../src/pages/components/ProgramsReportActionDialogs.jsx#L82)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ปิดได้เมื่อไม่อยู่ระหว่างดำเนินการ
- **Output:** สถานะปิด dialog

<a id="fn-revokepermissiondialog-handleconfirm"></a>

### `RevokePermissionDialog.handleConfirm()`

[src/pages/components/ProgramsReportActionDialogs.jsx:88](../src/pages/components/ProgramsReportActionDialogs.jsx#L88)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ target
- **Process:** ตรวจ programId/serialNo ก่อน revokeProgramPrivilege; สำเร็จส่ง event program-privilege-revoked และ callback
- **Output:** ผลถอนสิทธิ์และข้อความผิดพลาดเมื่อข้อมูลไม่ครบ

**เรียก/เชื่อมโยง:** [`revokeProgramPrivilege()`](10-api-services.md#fn-revokeprogramprivilege)

<a id="module-src-pages-components-specificprogrambatch-js"></a>

## src/pages/components/specificProgramBatch.js

[src/pages/components/specificProgramBatch.js](../src/pages/components/specificProgramBatch.js)

**ฟังก์ชัน:** [`runSpecificProgramBatch()`](#fn-runspecificprogrambatch)

<a id="fn-runspecificprogrambatch"></a>

### `runSpecificProgramBatch()`

[src/pages/components/specificProgramBatch.js:2](../src/pages/components/specificProgramBatch.js#L2)

**รูปแบบในซอร์ส:** `async function runSpecificProgramBatch(programs, execute, onProgress = () => {})`

- **Input:** programs, execute และ onProgress
- **Process:** ทำคำสั่งทีละรายการ; ใช้ programIds ที่ API คืนมาเพื่อทำเครื่องหมายรายการกลุ่มเดียวกันว่าสำเร็จโดยไม่ยิงซ้ำ; เก็บ failure แยกและรายงานความคืบหน้า
- **Output:** object succeeded และ failed

<a id="module-src-pages-components-specificprogramsbatchdialog-jsx"></a>

## src/pages/components/SpecificProgramsBatchDialog.jsx

[src/pages/components/SpecificProgramsBatchDialog.jsx](../src/pages/components/SpecificProgramsBatchDialog.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./specificProgramBatch`](#module-src-pages-components-specificprogrambatch-js), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`SpecificProgramsBatchDialog()`](#fn-specificprogramsbatchdialog), [`SpecificProgramsBatchDialog.handleConfirm()`](#fn-specificprogramsbatchdialog-handleconfirm)

<a id="fn-specificprogramsbatchdialog"></a>

### `SpecificProgramsBatchDialog()`

[src/pages/components/SpecificProgramsBatchDialog.jsx:56](../src/pages/components/SpecificProgramsBatchDialog.jsx#L56)

**รูปแบบในซอร์ส:** `function SpecificProgramsBatchDialog({ action, programs, onClose, onResult, onBusyChange, permissionContext = {} })`

- **Input:** action, programs, onClose, onResult, onBusyChange และ permissionContext
- **Process:** เตรียมข้อความยืนยันตาม action; เก็บรายการคงค้างและผลคำสั่งเพื่อให้ลองใหม่เฉพาะรายการล้มเหลว; ตัว dialog เปิดขณะ component ถูก mount
- **Output:** dialog คำสั่งหลายโปรแกรม

<a id="fn-specificprogramsbatchdialog-handleconfirm"></a>

### `SpecificProgramsBatchDialog.handleConfirm()`

[src/pages/components/SpecificProgramsBatchDialog.jsx:65](../src/pages/components/SpecificProgramsBatchDialog.jsx#L65)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ pendingRef และ permissionContext
- **Process:** กันการส่งซ้ำด้วย runningRef; ตรวจ serial สำหรับ specific; เรียก runSpecificProgramBatch แล้วเก็บเฉพาะ failed ไว้ลองใหม่; แจ้งผลและปิดเมื่อสำเร็จครบ
- **Output:** ผลสำเร็จบางส่วนหรือทั้งหมด; ปลด busy ใน finally

**เรียก/เชื่อมโยง:** [`runSpecificProgramBatch()`](#fn-runspecificprogrambatch)

[กลับสารบัญ](00-index.md)
