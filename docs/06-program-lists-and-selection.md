# 06 — รายการโปรแกรมและการเลือกสิทธิ์

[สารบัญ](00-index.md)

## เลือกรายการแล้วทำคำสั่ง

แต่ละรายการโหลดข้อมูลผ่าน auditService แล้วค้นหา/แบ่งหน้าภายในเว็บ รายการโปรแกรมใช้ได้ทุกเครื่องและบังคับติดตั้งดึงจาก Master จึงแสดงได้แม้ยังไม่มีเครื่องติดตั้ง

| รายการ | วิธีเลือกและคำสั่ง |
|---|---|
| เฉพาะเครื่อง | แถวโปรแกรมมี checkbox และหุบ/ขยายชื่อเครื่อง; ปุ่มถอนสิทธิ์ที่เครื่อง; ด้านบนมีถอนสิทธิ์รายเครื่องทั้งหมด อนุญาต บังคับติดตั้ง และยกเลิกใช้งาน |
| ใช้ได้ทุกเครื่อง / บังคับติดตั้ง | เลือกหลายโปรแกรมและสลับนโยบาย/ถอนสิทธิ์/ยกเลิกใช้งานจากคำสั่งด้านบน |
| โปรแกรมทั้งหมด | ตัวเลือกแรกกำหนด flag ของชุดเลือก; รายการ flag อื่นเลือกเพิ่มไม่ได้; คำสั่งที่ตรงนโยบายเดิมไม่ต้องส่งซ้ำ |
| ยกเลิกใช้งาน | ใช้ ProgramMasterList กับ loader รายการ expired และคำสั่งกลับไปใช้งาน |

`normalizePrograms` ตัดโปรแกรมที่ไม่เหลือเครื่องออกจากรายการสิทธิ์ใน UI การเปลี่ยน flag เมื่อสิทธิ์หมดเป็นหน้าที่ API; การหายจากหน้านี้อย่างเดียวไม่ได้พิสูจน์ว่าฐานข้อมูลเปลี่ยนแล้ว

หลัง API สำเร็จ การตอบกลับ `programIds` ใช้ระบุสมาชิกกลุ่มเวอร์ชันที่ Backend จัดการแล้ว จึงไม่ต้องส่งคำสั่งซ้ำให้ทุกแถวของกลุ่มเดียวกัน ดู [คำสั่งหลายรายการ](07-program-actions.md)

## ชุดแสดงผลเดิมที่ยังอยู่

`ProgramPermissionLists.jsx` re-export `SpecificComputersProgramList` ให้หน้าหลัก ส่วน `AllComputersProgramList` กับปุ่มต่อรายการในไฟล์นี้ยังอยู่ แต่สองมุมมอง flag 0/1 ใช้ `RequiredInstallProgramList` แล้ว เช่นเดียวกับ `MasterProgramsList` รุ่นเดิมที่หน้าหลักแทนด้วย `MasterProgramSelectionList`

## ไฟล์ในส่วนนี้

- [`src/pages/components/MasterProgramComputerPicker.jsx`](#module-src-pages-components-masterprogramcomputerpicker-jsx)
- [`src/pages/components/MasterProgramSelectionList.jsx`](#module-src-pages-components-masterprogramselectionlist-jsx)
- [`src/pages/components/ProgramMasterLists.jsx`](#module-src-pages-components-programmasterlists-jsx)
- [`src/pages/components/ProgramPermissionLists.jsx`](#module-src-pages-components-programpermissionlists-jsx)
- [`src/pages/components/RequiredInstallProgramList.jsx`](#module-src-pages-components-requiredinstallprogramlist-jsx)
- [`src/pages/components/SpecificComputersProgramList.jsx`](#module-src-pages-components-specificcomputersprogramlist-jsx)

<a id="module-src-pages-components-masterprogramcomputerpicker-jsx"></a>

## src/pages/components/MasterProgramComputerPicker.jsx

[src/pages/components/MasterProgramComputerPicker.jsx](../src/pages/components/MasterProgramComputerPicker.jsx)

**เชื่อมกับ:** [`../../services/computerService`](10-api-services.md#module-src-services-computerservice-js), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`MasterProgramComputerPicker()`](#fn-masterprogramcomputerpicker), [`MasterProgramComputerPicker.load()`](#fn-masterprogramcomputerpicker-load)

<a id="fn-masterprogramcomputerpicker"></a>

### `MasterProgramComputerPicker()`

[src/pages/components/MasterProgramComputerPicker.jsx:6](../src/pages/components/MasterProgramComputerPicker.jsx#L6)

**รูปแบบในซอร์ส:** `function MasterProgramComputerPicker({ onClose, onChoose })`

- **Input:** onClose และ onChoose; เก็บคำค้นหา/เครื่องที่เลือกใน state ภายใน
- **Process:** โหลดรายการเครื่อง ล้างรายการซ้ำด้วย serial_no; ค้นหาภายในและแบ่งหน้าครั้งละ 10; ส่ง serial ที่เลือกกลับผู้เรียก
- **Output:** ตัวเลือกเครื่องสำหรับให้สิทธิ์; ไม่เขียน API สิทธิ์เอง

**เรียก/เชื่อมโยง:** [`MasterProgramComputerPicker.load()`](#fn-masterprogramcomputerpicker-load)

<a id="fn-masterprogramcomputerpicker-load"></a>

### `MasterProgramComputerPicker.load()`

[src/pages/components/MasterProgramComputerPicker.jsx:16](../src/pages/components/MasterProgramComputerPicker.jsx#L16)

**รูปแบบในซอร์ส:** `async function load()`

- **Input:** AbortSignal ของ effect
- **Process:** เรียก getProgramPermissionComputers; รับเฉพาะ serial ที่ไม่ว่าง สร้าง Map กันเครื่องซ้ำและคงการเลือกที่ยังมีอยู่
- **Output:** รายการเครื่องสำหรับเลือก

**เรียก/เชื่อมโยง:** [`getProgramPermissionComputers()`](10-api-services.md#fn-getprogrampermissioncomputers)

<a id="module-src-pages-components-masterprogramselectionlist-jsx"></a>

## src/pages/components/MasterProgramSelectionList.jsx

[src/pages/components/MasterProgramSelectionList.jsx](../src/pages/components/MasterProgramSelectionList.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./SpecificProgramsBatchDialog`](07-program-actions.md#module-src-pages-components-specificprogramsbatchdialog-jsx), [`./MasterProgramComputerPicker`](#module-src-pages-components-masterprogramcomputerpicker-jsx), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`MasterProgramSelectionList()`](#fn-masterprogramselectionlist), [`MasterProgramSelectionList.refresh()`](#fn-masterprogramselectionlist-refresh), [`MasterProgramSelectionList.loadPrograms()`](#fn-masterprogramselectionlist-loadprograms), [`MasterProgramSelectionList.toggleProgram()`](#fn-masterprogramselectionlist-toggleprogram), [`MasterProgramSelectionList.openBatch()`](#fn-masterprogramselectionlist-openbatch), [`MasterProgramSelectionList.handleBatchResult()`](#fn-masterprogramselectionlist-handlebatchresult)

<a id="fn-masterprogramselectionlist"></a>

### `MasterProgramSelectionList()`

[src/pages/components/MasterProgramSelectionList.jsx:26](../src/pages/components/MasterProgramSelectionList.jsx#L26)

**รูปแบบในซอร์ส:** `function MasterProgramSelectionList()`

- **Input:** ไม่มีพารามิเตอร์; เก็บคำค้นหาและ selection ภายใน
- **Process:** โหลด Master ทุกสถานะ; แบ่งหน้าในเว็บ; ล็อกให้เลือกได้เฉพาะ flag เดียวกันและแสดงคำสั่งตามสถานะ
- **Output:** รายการโปรแกรมทั้งหมดและการเลือกเพื่อทำงานหลายรายการ

**เรียก/เชื่อมโยง:** [`MasterProgramSelectionList.loadPrograms()`](#fn-masterprogramselectionlist-loadprograms), [`MasterProgramSelectionList.openBatch()`](#fn-masterprogramselectionlist-openbatch), [`MasterProgramSelectionList.toggleProgram()`](#fn-masterprogramselectionlist-toggleprogram)

<a id="fn-masterprogramselectionlist-refresh"></a>

### `MasterProgramSelectionList.refresh()`

[src/pages/components/MasterProgramSelectionList.jsx:42](../src/pages/components/MasterProgramSelectionList.jsx#L42)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เพิ่ม refreshVersion ให้ effect เรียกโหลดอีกครั้ง
- **Output:** เริ่มรอบโหลดรายการใหม่

<a id="fn-masterprogramselectionlist-loadprograms"></a>

### `MasterProgramSelectionList.loadPrograms()`

[src/pages/components/MasterProgramSelectionList.jsx:49](../src/pages/components/MasterProgramSelectionList.jsx#L49)

**รูปแบบในซอร์ส:** `async function loadPrograms()`

- **Input:** AbortSignal ของ effect
- **Process:** อ่าน getAllMasterPrograms แปลง id/flag/is_expired และคงการเลือกเฉพาะรายการที่ยังมีและ flag ตรงกัน
- **Output:** รายการ Master และ selection ที่ใช้ได้

**เรียก/เชื่อมโยง:** [`getAllMasterPrograms()`](10-api-services.md#fn-getallmasterprograms)

<a id="fn-masterprogramselectionlist-toggleprogram"></a>

### `MasterProgramSelectionList.toggleProgram()`

[src/pages/components/MasterProgramSelectionList.jsx:98](../src/pages/components/MasterProgramSelectionList.jsx#L98)

**รูปแบบในซอร์ส:** `(program) =>`

- **Input:** program เป้าหมาย
- **Process:** ยกเลิกเลือกได้เสมอ; เพิ่มเลือกได้เมื่อ flag ตรงกับกลุ่มที่เลือกอยู่
- **Output:** Set รายการที่เลือก

<a id="fn-masterprogramselectionlist-openbatch"></a>

### `MasterProgramSelectionList.openBatch()`

[src/pages/components/MasterProgramSelectionList.jsx:109](../src/pages/components/MasterProgramSelectionList.jsx#L109)

**รูปแบบในซอร์ส:** `(action) =>`

- **Input:** ชนิดคำสั่ง
- **Process:** ตรวจการเลือกและสถานะปุ่ม; specific เปิดตัวเลือกเครื่อง; คำสั่งอื่นเก็บรายการกับ sourceFlag เพื่อเปิด dialog ยืนยัน
- **Output:** หน้าต่างคำสั่งที่เหมาะกับรายการเลือก

<a id="fn-masterprogramselectionlist-handlebatchresult"></a>

### `MasterProgramSelectionList.handleBatchResult()`

[src/pages/components/MasterProgramSelectionList.jsx:122](../src/pages/components/MasterProgramSelectionList.jsx#L122)

**รูปแบบในซอร์ส:** `({ succeeded, failed }) =>`

- **Input:** ผลคำสั่งหลายรายการ
- **Process:** ลบเฉพาะรายการที่สำเร็จออกจาก selection แจ้ง event ให้โหลดใหม่และแสดงผลสำเร็จ/บางรายการล้มเหลว
- **Output:** ผลสรุปและรายการที่ยังต้องดำเนินการ

<a id="module-src-pages-components-programmasterlists-jsx"></a>

## src/pages/components/ProgramMasterLists.jsx

[src/pages/components/ProgramMasterLists.jsx](../src/pages/components/ProgramMasterLists.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./ProgramExpirationAction`](07-program-actions.md#module-src-pages-components-programexpirationaction-jsx), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`getProgramStatus()`](#fn-getprogramstatus), [`ProgramMasterList()`](#fn-programmasterlist), [`ProgramMasterList.load()`](#fn-programmasterlist-load), [`ProgramMasterList.handleProgramStatusChanged()`](#fn-programmasterlist-handleprogramstatuschanged), [`MasterProgramsList()`](#fn-masterprogramslist), [`ExpiredProgramsList()`](#fn-expiredprogramslist)

<a id="fn-getprogramstatus"></a>

### `getProgramStatus()`

[src/pages/components/ProgramMasterLists.jsx:14](../src/pages/components/ProgramMasterLists.jsx#L14)

**รูปแบบในซอร์ส:** `function getProgramStatus(program)`

- **Input:** program ที่มี flag และ is_expired
- **Process:** พิจารณายกเลิกใช้งานก่อน แล้วแปลง flag เป็นข้อความ; flag 3 ใช้ป้าย ต้องตรวจสอบ ใน component นี้
- **Output:** ข้อความและรูปแบบป้ายสถานะ

<a id="fn-programmasterlist"></a>

### `ProgramMasterList()`

[src/pages/components/ProgramMasterLists.jsx:26](../src/pages/components/ProgramMasterLists.jsx#L26)

**รูปแบบในซอร์ส:** `function ProgramMasterList({ emptyText, loadPrograms, loadTotal, paginate = false, showStatus = true, subtitle, title })`

- **Input:** ชื่อหัวข้อ loader คำค้นหา และตัวเลือกแบ่งหน้า
- **Process:** ส่วนแสดง Master แบบใช้ซ้ำ; โหลดรายการและจำนวนพร้อมกันเมื่อเปิด server pagination; รับ event ให้รีเฟรช
- **Output:** รายการ Master ตาม loader ที่ส่งเข้า

**เรียก/เชื่อมโยง:** [`ProgramMasterList.load()`](#fn-programmasterlist-load), [`getProgramStatus()`](#fn-getprogramstatus)

<a id="fn-programmasterlist-load"></a>

### `ProgramMasterList.load()`

[src/pages/components/ProgramMasterLists.jsx:36](../src/pages/components/ProgramMasterLists.jsx#L36)

**รูปแบบในซอร์ส:** `async function load()`

- **Input:** AbortSignal และค่าแบ่งหน้า
- **Process:** เรียก loader และ total loader เมื่อจำเป็น ตรวจรูปแบบแล้วเก็บรายการ/จำนวน
- **Output:** state รายการ จำนวน และสถานะโหลด

<a id="fn-programmasterlist-handleprogramstatuschanged"></a>

### `ProgramMasterList.handleProgramStatusChanged()`

[src/pages/components/ProgramMasterLists.jsx:61](../src/pages/components/ProgramMasterLists.jsx#L61)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เรียก load อีกครั้งเมื่อได้รับ event เปลี่ยนสถานะโปรแกรม
- **Output:** เริ่มโหลดใหม่

**เรียก/เชื่อมโยง:** [`ProgramMasterList.load()`](#fn-programmasterlist-load)

<a id="fn-masterprogramslist"></a>

### `MasterProgramsList()`

[src/pages/components/ProgramMasterLists.jsx:168](../src/pages/components/ProgramMasterLists.jsx#L168)

**รูปแบบในซอร์ส:** `function MasterProgramsList()`

- **Input:** props ของรายการ
- **Process:** กำหนด loader รายการ Master ให้ ProgramMasterList; ยังอยู่ในซอร์ส แต่มุมมอง Master ปัจจุบันใช้ MasterProgramSelectionList
- **Output:** wrapper รายการ Master รุ่นเดิม

<a id="fn-expiredprogramslist"></a>

### `ExpiredProgramsList()`

[src/pages/components/ProgramMasterLists.jsx:181](../src/pages/components/ProgramMasterLists.jsx#L181)

**รูปแบบในซอร์ส:** `function ExpiredProgramsList()`

- **Input:** props ของรายการ
- **Process:** กำหนด getExpiredMasterPrograms ให้ ProgramMasterList
- **Output:** รายการโปรแกรมยกเลิกใช้งาน

<a id="module-src-pages-components-programpermissionlists-jsx"></a>

## src/pages/components/ProgramPermissionLists.jsx

[src/pages/components/ProgramPermissionLists.jsx](../src/pages/components/ProgramPermissionLists.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./ProgramExpirationAction`](07-program-actions.md#module-src-pages-components-programexpirationaction-jsx), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`EmptyState()`](#fn-emptystate), [`RevokeAllComputersAction()`](#fn-revokeallcomputersaction), [`RevokeAllComputersAction.handleClose()`](#fn-revokeallcomputersaction-handleclose), [`RevokeAllComputersAction.handleConfirm()`](#fn-revokeallcomputersaction-handleconfirm), [`AllowAllComputersAction()`](#fn-allowallcomputersaction), [`AllowAllComputersAction.handleOpen()`](#fn-allowallcomputersaction-handleopen), [`AllowAllComputersAction.handleClose()`](#fn-allowallcomputersaction-handleclose), [`AllowAllComputersAction.handleConfirm()`](#fn-allowallcomputersaction-handleconfirm), [`normalizeAllComputerPrograms()`](#fn-normalizeallcomputerprograms), [`RequireAllComputersAction()`](#fn-requireallcomputersaction), [`RequireAllComputersAction.close()`](#fn-requireallcomputersaction-close), [`RequireAllComputersAction.confirm()`](#fn-requireallcomputersaction-confirm), [`AllComputersProgramList()`](#fn-allcomputersprogramlist), [`AllComputersProgramList.loadPrograms()`](#fn-allcomputersprogramlist-loadprograms), [`AllComputersProgramList.handleProgramStatusChanged()`](#fn-allcomputersprogramlist-handleprogramstatuschanged)

<a id="fn-emptystate"></a>

### `EmptyState()`

[src/pages/components/ProgramPermissionLists.jsx:16](../src/pages/components/ProgramPermissionLists.jsx#L16)

**รูปแบบในซอร์ส:** `function EmptyState({ text })`

- **Input:** text
- **Process:** แสดงข้อความที่รับมาเมื่อรายการว่าง
- **Output:** ส่วนแสดงสถานะไม่มีข้อมูล

<a id="fn-revokeallcomputersaction"></a>

### `RevokeAllComputersAction()`

[src/pages/components/ProgramPermissionLists.jsx:24](../src/pages/components/ProgramPermissionLists.jsx#L24)

**รูปแบบในซอร์ส:** `function RevokeAllComputersAction({ programId, programName, specificComputers = false })`

- **Input:** programId, programName และ specificComputers ซึ่งเริ่มต้น false
- **Process:** เปิดหน้าต่างยืนยันถอนสิทธิ์พร้อมสถานะกำลังทำงาน
- **Output:** ปุ่มและ dialog ถอนสิทธิ์

<a id="fn-revokeallcomputersaction-handleclose"></a>

### `RevokeAllComputersAction.handleClose()`

[src/pages/components/ProgramPermissionLists.jsx:30](../src/pages/components/ProgramPermissionLists.jsx#L30)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ปิด dialog และล้าง error เฉพาะเมื่อไม่ได้กำลังส่งคำสั่ง
- **Output:** ปิดหน้าต่างยืนยัน

<a id="fn-revokeallcomputersaction-handleconfirm"></a>

### `RevokeAllComputersAction.handleConfirm()`

[src/pages/components/ProgramPermissionLists.jsx:36](../src/pages/components/ProgramPermissionLists.jsx#L36)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ programId/โหมด
- **Process:** เลือกระหว่าง revokeProgramForSpecificComputers กับ revokeProgramForAllComputers; สำเร็จแจ้ง event และปิด dialog; ผิดพลาดเก็บ error
- **Output:** ผลถอนสิทธิ์จาก API

<a id="fn-allowallcomputersaction"></a>

### `AllowAllComputersAction()`

[src/pages/components/ProgramPermissionLists.jsx:93](../src/pages/components/ProgramPermissionLists.jsx#L93)

**รูปแบบในซอร์ส:** `function AllowAllComputersAction({ programId, programName })`

- **Input:** programId และ programName
- **Process:** แสดงปุ่มและ dialog อนุญาตใช้ทุกเครื่องโดยไม่บังคับติดตั้ง
- **Output:** ชุดคำสั่งอนุญาต

<a id="fn-allowallcomputersaction-handleopen"></a>

### `AllowAllComputersAction.handleOpen()`

[src/pages/components/ProgramPermissionLists.jsx:98](../src/pages/components/ProgramPermissionLists.jsx#L98)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เมื่อไม่กำลังส่งคำสั่งให้ล้าง error และเปิด dialog
- **Output:** เปิดยืนยันอนุญาต

<a id="fn-allowallcomputersaction-handleclose"></a>

### `AllowAllComputersAction.handleClose()`

[src/pages/components/ProgramPermissionLists.jsx:104](../src/pages/components/ProgramPermissionLists.jsx#L104)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ไม่ปิดระหว่างส่งคำสั่ง; เมื่อว่างจึงปิดและล้าง error
- **Output:** ปิด dialog

<a id="fn-allowallcomputersaction-handleconfirm"></a>

### `AllowAllComputersAction.handleConfirm()`

[src/pages/components/ProgramPermissionLists.jsx:110](../src/pages/components/ProgramPermissionLists.jsx#L110)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ programId
- **Process:** เรียก allowProgramForAllComputers; สำเร็จแจ้ง event และปิด dialog; จัดการ busy/error
- **Output:** ผลอนุญาตจาก API

**เรียก/เชื่อมโยง:** [`allowProgramForAllComputers()`](10-api-services.md#fn-allowprogramforallcomputers)

<a id="fn-normalizeallcomputerprograms"></a>

### `normalizeAllComputerPrograms()`

[src/pages/components/ProgramPermissionLists.jsx:166](../src/pages/components/ProgramPermissionLists.jsx#L166)

**รูปแบบในซอร์ส:** `function normalizeAllComputerPrograms(programs)`

- **Input:** รายการจาก API
- **Process:** แปลง program_id/id และ program_name/programName เป็นรูปแบบรายการในเว็บ
- **Output:** array รายการโปรแกรม

<a id="fn-requireallcomputersaction"></a>

### `RequireAllComputersAction()`

[src/pages/components/ProgramPermissionLists.jsx:173](../src/pages/components/ProgramPermissionLists.jsx#L173)

**รูปแบบในซอร์ส:** `function RequireAllComputersAction({ programId, programName })`

- **Input:** programId และ programName
- **Process:** แสดงปุ่มและ dialog บังคับติดตั้งทุกเครื่อง
- **Output:** ชุดคำสั่งกำหนดนโยบายบังคับติดตั้ง

<a id="fn-requireallcomputersaction-close"></a>

### `RequireAllComputersAction.close()`

[src/pages/components/ProgramPermissionLists.jsx:177](../src/pages/components/ProgramPermissionLists.jsx#L177)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ปิด dialog ได้เมื่อไม่กำลังดำเนินการ
- **Output:** สถานะปิดยืนยัน

<a id="fn-requireallcomputersaction-confirm"></a>

### `RequireAllComputersAction.confirm()`

[src/pages/components/ProgramPermissionLists.jsx:178](../src/pages/components/ProgramPermissionLists.jsx#L178)

**รูปแบบในซอร์ส:** `async () =>`

- **Input:** ไม่มีพารามิเตอร์; ใช้ programId
- **Process:** เรียก requireProgramOnAllComputers แล้วแจ้ง event และปิด dialog เมื่อสำเร็จ; เก็บ error หากล้มเหลว
- **Output:** ผลกำหนดนโยบายจาก API

**เรียก/เชื่อมโยง:** [`requireProgramOnAllComputers()`](10-api-services.md#fn-requireprogramonallcomputers)

<a id="fn-allcomputersprogramlist"></a>

### `AllComputersProgramList()`

[src/pages/components/ProgramPermissionLists.jsx:212](../src/pages/components/ProgramPermissionLists.jsx#L212)

**รูปแบบในซอร์ส:** `function AllComputersProgramList({ programs, requiredInstall = false })`

- **Input:** programs และ requiredInstall ซึ่งเริ่มต้น false
- **Process:** รายการรุ่นเดิม; โหลดและแสดงคำสั่งต่อรายการ; มุมมองหลัก flag 0/1 ใช้ RequiredInstallProgramList แทน
- **Output:** รายการรุ่นเดิมที่ยังอยู่ในไฟล์

**เรียก/เชื่อมโยง:** [`AllComputersProgramList.loadPrograms()`](#fn-allcomputersprogramlist-loadprograms)

<a id="fn-allcomputersprogramlist-loadprograms"></a>

### `AllComputersProgramList.loadPrograms()`

[src/pages/components/ProgramPermissionLists.jsx:218](../src/pages/components/ProgramPermissionLists.jsx#L218)

**รูปแบบในซอร์ส:** `async function loadPrograms()`

- **Input:** ไม่มีพารามิเตอร์; ใช้ AbortSignal ของ effect และ requiredInstall
- **Process:** true อ่าน getRequiredInstallPrograms; false อ่าน getAllComputersProgramReports; แปลงด้วย normalizeAllComputerPrograms
- **Output:** state รายการตามนโยบายที่เลือก

**เรียก/เชื่อมโยง:** [`getRequiredInstallPrograms()`](10-api-services.md#fn-getrequiredinstallprograms), [`getAllComputersProgramReports()`](10-api-services.md#fn-getallcomputersprogramreports), [`normalizeAllComputerPrograms()`](#fn-normalizeallcomputerprograms)

<a id="fn-allcomputersprogramlist-handleprogramstatuschanged"></a>

### `AllComputersProgramList.handleProgramStatusChanged()`

[src/pages/components/ProgramPermissionLists.jsx:235](../src/pages/components/ProgramPermissionLists.jsx#L235)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เรียก loadPrograms อีกครั้งเมื่อได้รับ event เปลี่ยนสถานะ
- **Output:** เริ่มโหลดรายการใหม่

**เรียก/เชื่อมโยง:** [`AllComputersProgramList.loadPrograms()`](#fn-allcomputersprogramlist-loadprograms)

<a id="module-src-pages-components-requiredinstallprogramlist-jsx"></a>

## src/pages/components/RequiredInstallProgramList.jsx

[src/pages/components/RequiredInstallProgramList.jsx](../src/pages/components/RequiredInstallProgramList.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./SpecificProgramsBatchDialog`](07-program-actions.md#module-src-pages-components-specificprogramsbatchdialog-jsx), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`RequiredInstallProgramList()`](#fn-requiredinstallprogramlist), [`RequiredInstallProgramList.refresh()`](#fn-requiredinstallprogramlist-refresh), [`RequiredInstallProgramList.loadPrograms()`](#fn-requiredinstallprogramlist-loadprograms), [`RequiredInstallProgramList.openBatch()`](#fn-requiredinstallprogramlist-openbatch), [`RequiredInstallProgramList.handleBatchResult()`](#fn-requiredinstallprogramlist-handlebatchresult)

<a id="fn-requiredinstallprogramlist"></a>

### `RequiredInstallProgramList()`

[src/pages/components/RequiredInstallProgramList.jsx:17](../src/pages/components/RequiredInstallProgramList.jsx#L17)

**รูปแบบในซอร์ส:** `function RequiredInstallProgramList({ requiredInstall = true, initialPrograms = [] })`

- **Input:** requiredInstall ซึ่งเริ่มต้น true และ initialPrograms ซึ่งเริ่มต้น array ว่าง
- **Process:** true โหลดโปรแกรมบังคับติดตั้ง; false โหลดโปรแกรมอนุญาตทุกเครื่อง; ค้นหา/แบ่งหน้าภายในและเลือกหลายรายการเพื่อใช้คำสั่งด้านบน
- **Output:** รายการ Master ของนโยบาย flag 1 หรือ 0

**เรียก/เชื่อมโยง:** [`RequiredInstallProgramList.loadPrograms()`](#fn-requiredinstallprogramlist-loadprograms), [`RequiredInstallProgramList.openBatch()`](#fn-requiredinstallprogramlist-openbatch)

<a id="fn-requiredinstallprogramlist-refresh"></a>

### `RequiredInstallProgramList.refresh()`

[src/pages/components/RequiredInstallProgramList.jsx:32](../src/pages/components/RequiredInstallProgramList.jsx#L32)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เพิ่ม refreshVersion เมื่อได้รับ event เปลี่ยนสถานะ
- **Output:** เริ่มโหลดใหม่

<a id="fn-requiredinstallprogramlist-loadprograms"></a>

### `RequiredInstallProgramList.loadPrograms()`

[src/pages/components/RequiredInstallProgramList.jsx:39](../src/pages/components/RequiredInstallProgramList.jsx#L39)

**รูปแบบในซอร์ส:** `async function loadPrograms()`

- **Input:** AbortSignal ของ effect และ requiredInstall
- **Process:** เลือก API ให้ตรงนโยบาย ตรวจรายการและคง selection เฉพาะ ID ที่ยังมี
- **Output:** รายการและการเลือกที่อัปเดต

**เรียก/เชื่อมโยง:** [`getRequiredInstallPrograms()`](10-api-services.md#fn-getrequiredinstallprograms), [`getAllComputersProgramReports()`](10-api-services.md#fn-getallcomputersprogramreports)

<a id="fn-requiredinstallprogramlist-openbatch"></a>

### `RequiredInstallProgramList.openBatch()`

[src/pages/components/RequiredInstallProgramList.jsx:74](../src/pages/components/RequiredInstallProgramList.jsx#L74)

**รูปแบบในซอร์ส:** `(action) =>`

- **Input:** ชนิดคำสั่ง
- **Process:** เก็บคำสั่งและรายการเลือกเพื่อเปิด dialog; ข้ามเมื่อไม่มีรายการหรือยังทำงานอยู่
- **Output:** batch dialog พร้อมรายการเป้าหมาย

<a id="fn-requiredinstallprogramlist-handlebatchresult"></a>

### `RequiredInstallProgramList.handleBatchResult()`

[src/pages/components/RequiredInstallProgramList.jsx:81](../src/pages/components/RequiredInstallProgramList.jsx#L81)

**รูปแบบในซอร์ส:** `({ succeeded, failed }) =>`

- **Input:** ผลการทำคำสั่งหลายรายการ
- **Process:** ยกเลิกเลือกเฉพาะที่สำเร็จ ส่ง event รีเฟรช และแสดงข้อความเมื่อสำเร็จบางส่วน
- **Output:** selection และข้อความผลลัพธ์

<a id="module-src-pages-components-specificcomputersprogramlist-jsx"></a>

## src/pages/components/SpecificComputersProgramList.jsx

[src/pages/components/SpecificComputersProgramList.jsx](../src/pages/components/SpecificComputersProgramList.jsx)

**เชื่อมกับ:** [`../../services/auditService`](10-api-services.md#module-src-services-auditservice-js), [`./SpecificProgramsBatchDialog`](07-program-actions.md#module-src-pages-components-specificprogramsbatchdialog-jsx), [`./programsReportTheme`](05-program-review-workflow.md#module-src-pages-components-programsreporttheme-js)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`normalizePrograms()`](#fn-normalizeprograms), [`ProgramRow()`](#fn-programrow), [`SpecificComputersProgramList()`](#fn-specificcomputersprogramlist), [`SpecificComputersProgramList.refresh()`](#fn-specificcomputersprogramlist-refresh), [`SpecificComputersProgramList.loadPrograms()`](#fn-specificcomputersprogramlist-loadprograms), [`SpecificComputersProgramList.toggleSet()`](#fn-specificcomputersprogramlist-toggleset), [`SpecificComputersProgramList.openBatch()`](#fn-specificcomputersprogramlist-openbatch), [`SpecificComputersProgramList.handleBatchResult()`](#fn-specificcomputersprogramlist-handlebatchresult)

<a id="fn-normalizeprograms"></a>

### `normalizePrograms()`

[src/pages/components/SpecificComputersProgramList.jsx:14](../src/pages/components/SpecificComputersProgramList.jsx#L14)

**รูปแบบในซอร์ส:** `function normalizePrograms(privileges)`

- **Input:** แถวสิทธิ์รายเครื่องจาก API
- **Process:** รวมด้วย program_id; ข้ามแถวที่ serial ว่างจาก LEFT JOIN; กัน serial ซ้ำ; ไม่คืนโปรแกรมที่ไม่เหลือเครื่อง
- **Output:** รายการโปรแกรมพร้อม array เครื่องที่ได้รับสิทธิ์

<a id="fn-programrow"></a>

### `ProgramRow()`

[src/pages/components/SpecificComputersProgramList.jsx:32](../src/pages/components/SpecificComputersProgramList.jsx#L32)

**รูปแบบในซอร์ส:** `function ProgramRow({ program, selected, expanded, disabled, onSelect, onToggle, onRevoke })`

- **Input:** program, สถานะเลือก/ขยาย และ callback
- **Process:** แสดงแถวโปรแกรมพร้อม checkbox และส่วนหุบ/ขยายเครื่อง; ปุ่มถอนสิทธิ์ส่งเป้าหมายให้ผู้เรียก
- **Output:** แถวโปรแกรมและรายชื่อเครื่อง

<a id="fn-specificcomputersprogramlist"></a>

### `SpecificComputersProgramList()`

[src/pages/components/SpecificComputersProgramList.jsx:70](../src/pages/components/SpecificComputersProgramList.jsx#L70)

**รูปแบบในซอร์ส:** `function SpecificComputersProgramList({ programs = [], onRevoke })`

- **Input:** programs ซึ่งเริ่มต้น array ว่าง และ onRevoke
- **Process:** โหลดสิทธิ์และรวมเป็นกลุ่มโปรแกรม ค้นหาชื่อโปรแกรมหรือเครื่อง แบ่งหน้า 5 รายการ และเก็บการเลือก/ขยายแยกกัน
- **Output:** รายการโปรแกรมที่ใช้ได้เฉพาะเครื่อง

**เรียก/เชื่อมโยง:** [`SpecificComputersProgramList.loadPrograms()`](#fn-specificcomputersprogramlist-loadprograms), [`SpecificComputersProgramList.openBatch()`](#fn-specificcomputersprogramlist-openbatch), [`SpecificComputersProgramList.toggleSet()`](#fn-specificcomputersprogramlist-toggleset)

<a id="fn-specificcomputersprogramlist-refresh"></a>

### `SpecificComputersProgramList.refresh()`

[src/pages/components/SpecificComputersProgramList.jsx:86](../src/pages/components/SpecificComputersProgramList.jsx#L86)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เพิ่ม refreshVersion หลัง event เปลี่ยนสิทธิ์หรือสถานะ
- **Output:** เริ่มโหลดสิทธิ์ใหม่

<a id="fn-specificcomputersprogramlist-loadprograms"></a>

### `SpecificComputersProgramList.loadPrograms()`

[src/pages/components/SpecificComputersProgramList.jsx:97](../src/pages/components/SpecificComputersProgramList.jsx#L97)

**รูปแบบในซอร์ส:** `async function loadPrograms()`

- **Input:** AbortSignal ของ effect
- **Process:** อ่าน getSpecificComputersProgramReports แปลง normalizePrograms; ตัด ID ที่ไม่มีแล้วออกจาก selection และ expandedIds
- **Output:** รายการสิทธิ์ที่ยังมีเครื่อง

**เรียก/เชื่อมโยง:** [`getSpecificComputersProgramReports()`](10-api-services.md#fn-getspecificcomputersprogramreports), [`normalizePrograms()`](#fn-normalizeprograms)

<a id="fn-specificcomputersprogramlist-toggleset"></a>

### `SpecificComputersProgramList.toggleSet()`

[src/pages/components/SpecificComputersProgramList.jsx:135](../src/pages/components/SpecificComputersProgramList.jsx#L135)

**รูปแบบในซอร์ส:** `(setter, id) =>`

- **Input:** setter ของ Set และ id
- **Process:** คัดลอก Set แล้วเพิ่ม/ลบ id ก่อนส่งผ่าน setter
- **Output:** Set เลือกหรือขยายชุดใหม่

<a id="fn-specificcomputersprogramlist-openbatch"></a>

### `SpecificComputersProgramList.openBatch()`

[src/pages/components/SpecificComputersProgramList.jsx:140](../src/pages/components/SpecificComputersProgramList.jsx#L140)

**รูปแบบในซอร์ส:** `(action) =>`

- **Input:** ชนิดคำสั่ง
- **Process:** เก็บสำเนารายการที่เลือกและ action เพื่อเปิดยืนยัน
- **Output:** batch dialog ของโปรแกรมที่เลือก

<a id="fn-specificcomputersprogramlist-handlebatchresult"></a>

### `SpecificComputersProgramList.handleBatchResult()`

[src/pages/components/SpecificComputersProgramList.jsx:146](../src/pages/components/SpecificComputersProgramList.jsx#L146)

**รูปแบบในซอร์ส:** `({ succeeded, failed }) =>`

- **Input:** ผลหลายรายการ
- **Process:** ปลดเลือกเฉพาะที่สำเร็จ แจ้ง event โหลดใหม่และสรุปข้อผิดพลาดบางรายการ
- **Output:** รายการคงค้างและข้อความผล

[กลับสารบัญ](00-index.md)
