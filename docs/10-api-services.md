# 10 — Service ที่ติดต่อ API

[สารบัญ](00-index.md)

## หน้าที่ของ service

component ส่งข้อมูลที่จำเป็นให้ service; service ประกอบ path/query/body แล้วใช้ `requestJson` จัดการ fetch และ HTTP error ส่วนการคำนวณ Business Logic และ SQL อยู่ใน Backend

`requestJson` เติม Accept แต่ไม่เติม Content-Type JSON ให้อัตโนมัติ คำสั่งที่ส่ง JSON เช่น updateComputer และ insertProgramPrivilegesByComputer จึงกำหนด header เอง คำสั่งไม่มี body ไม่จำเป็นต้องสร้าง JSON ว่าง

## รูปแบบผลและข้อผิดพลาด

- HTTP ไม่สำเร็จ: client อ่าน message/error จาก JSON หากทำได้แล้ว throw Error
- HTTP 204 หรือ content-length เป็น 0: คืน undefined
- response เป็น JSON: อ่าน JSON; หากไม่ใช่ JSON คืน undefined
- signal ที่ส่งถึง fetch ยกเลิกคำขอได้; การอ่านผ่าน cache ร่วมใช้ signal ยกเลิกเฉพาะผู้รอ ดู [cache](11-cache-and-datetime.md)

service ไม่รับรอง schema ของทุก response; component ที่ใช้ต้องตรวจ items/array/total ตามหน้าที่ของตน ดูตัวอย่างและข้อกำหนด API เพิ่มใน [Swagger](http://localhost:3070/api-docs)

## Endpoint ที่ Frontend เรียก

ตารางนี้ครอบคลุมฟังก์ชันติดต่อ API ใน Frontend ไม่ใช่รายการทุก endpoint ที่มีใน Backend เครื่องหมาย `{...}` คือค่าที่ผู้เรียกใส่ ไม่ใช่ข้อความ literal ที่ส่งจริง

| ฟังก์ชัน | Method | Path ไม่รวม query |
|---|---|---|
| [`getAgentStatuses()`](#fn-getagentstatuses) | GET | `/agents/status` |
| [`getAgentStatusTotals()`](#fn-getagentstatustotals) | GET | `/agents/totals/status` |
| [`getAgentWaitingForRestart()`](#fn-getagentwaitingforrestart) | GET | `/agents/waiting-for-restart` |
| [`getAgentWaitingForUpdate()`](#fn-getagentwaitingforupdate) | GET | `/agents/waiting-for-update` |
| [`getProgramPermissionComputers()`](#fn-getprogrampermissioncomputers) | GET | `/computersAll` |
| [`getComputers()`](#fn-getcomputers) | GET | `/computers` |
| [`searchComputers()`](#fn-searchcomputers) | GET | `/computers/search` |
| [`getComputerTotal()`](#fn-getcomputertotal) | GET | `/computers/totals` |
| [`updateComputer()`](#fn-updatecomputer) | PUT | `/computers/{serialNo}` |
| [`getHardwarePendingCounts()`](#fn-gethardwarependingcounts) | GET | `/hardware-reports/pending-counts` |
| [`getHardwarePendingReports()`](#fn-gethardwarependingreports) | GET | `/hardware-reports/{reportType}/pending` |
| [`getHardwareChangeHistory()`](#fn-gethardwarechangehistory) | GET | `/hardware-reports/{reportType}/history` |
| [`getHardwareChangeHistoryByComputer()`](#fn-gethardwarechangehistorybycomputer) | GET | `/hardware-reports/{reportType}/history/{computerId}` |
| [`approveHardwarePendingReport()`](#fn-approvehardwarependingreport) | DELETE | `/hardware-reports/{reportType}/audits/{auditId}` |
| [`deleteHardwareHistory()`](#fn-deletehardwarehistory) | DELETE | `/hardware-reports/{reportType}/history/{computerId}/{hardwareId}` |
| [`getProgramAuditPage()`](#fn-getprogramauditpage) | GET | `/audit/program-page` |
| [`getProgramsReports()`](#fn-getprogramsreports) | GET | `/audit/report-programs` |
| [`getTotalAuditPrograms()`](#fn-gettotalauditprograms) | GET | `/audit/total-programs` |
| [`getAllComputersProgramReports()`](#fn-getallcomputersprogramreports) | GET | `/program-reports/all-computers` |
| [`getRequiredInstallPrograms()`](#fn-getrequiredinstallprograms) | GET | `/program-reports/required-install` |
| [`getSpecificComputersProgramReports()`](#fn-getspecificcomputersprogramreports) | GET | `/program-reports/specific-computers` |
| [`getAllMasterPrograms()`](#fn-getallmasterprograms) | GET | `/program-reports/master-programs` |
| [`getTotalMasterPrograms()`](#fn-gettotalmasterprograms) | GET | `/program-reports/master-programs/total` |
| [`getExpiredMasterPrograms()`](#fn-getexpiredmasterprograms) | GET | `/program-reports/expired-programs` |
| [`expireProgram()`](#fn-expireprogram) | PUT | `/programs/{programId}/expire` |
| [`activateProgram()`](#fn-activateprogram) | PUT | `/programs/{programId}/activate` |
| [`allowProgramForAllComputers()`](#fn-allowprogramforallcomputers) | PUT | `/program-privileges/{programId}/all-computers` |
| [`requireProgramOnAllComputers()`](#fn-requireprogramonallcomputers) | PUT | `/program-privileges/{programId}/require-all-computers` |
| [`revokeProgramForAllComputers()`](#fn-revokeprogramforallcomputers) | PUT | `/program-privileges/{programId}/revoke-all-computers` |
| [`revokeProgramForSpecificComputers()`](#fn-revokeprogramforspecificcomputers) | PUT | `/program-privileges/{programId}/revoke-specific-computers` |
| [`removeProgramAudit()`](#fn-removeprogramaudit) | DELETE | `/program-reports/{programId}/audit` |
| [`revokeProgramPrivilege()`](#fn-revokeprogramprivilege) | DELETE | `/program-privileges/{programId}/{serialNo}` |
| [`insertProgramPrivilegesByComputer()`](#fn-insertprogramprivilegesbycomputer) | POST | `/program-privileges` |
| [`getCpus()`](#fn-getcpus) | GET | `/cpus/{computerId}` |
| [`getRams()`](#fn-getrams) | GET | `/rams/{computerId}` |
| [`getStorages()`](#fn-getstorages) | GET | `/storages/{computerId}` |
| [`getGpus()`](#fn-getgpus) | GET | `/gpus/{computerId}` |
| [`getNetwork()`](#fn-getnetwork) | GET | `/network/{computerId}` |
| [`getPrograms()`](#fn-getprograms) | GET | `/programs/{computerId}` |
| [`getBattery()`](#fn-getbattery) | GET | `/battery/{computerId}` |
| [`getPrinters()`](#fn-getprinters) | GET | `/printer/{computerId}` |
| [`getDisplays()`](#fn-getdisplays) | GET | `/display/{computerId}` |

## ไฟล์ในส่วนนี้

- [`src/services/agentService.js`](#module-src-services-agentservice-js)
- [`src/services/auditService.js`](#module-src-services-auditservice-js)
- [`src/services/computerService.js`](#module-src-services-computerservice-js)
- [`src/services/departmentService.js`](#module-src-services-departmentservice-js)
- [`src/services/hardwareReportService.js`](#module-src-services-hardwarereportservice-js)
- [`src/services/hardwareService.js`](#module-src-services-hardwareservice-js)
- [`src/services/httpClient.js`](#module-src-services-httpclient-js)

<a id="module-src-services-agentservice-js"></a>

## src/services/agentService.js

[src/services/agentService.js](../src/services/agentService.js)

**เชื่อมกับ:** [`./httpClient`](#module-src-services-httpclient-js)

**ฟังก์ชัน:** [`getAgentStatuses()`](#fn-getagentstatuses), [`getAgentStatusTotals()`](#fn-getagentstatustotals), [`getAgentWaitingForRestart()`](#fn-getagentwaitingforrestart), [`getAgentWaitingForUpdate()`](#fn-getagentwaitingforupdate)

<a id="fn-getagentstatuses"></a>

### `getAgentStatuses()`

[src/services/agentService.js:4](../src/services/agentService.js#L4)

**รูปแบบในซอร์ส:** `function getAgentStatuses({ limit, offset, computerName, serialNumber, dept, status, signal } = {})`

- **Input:** limit, offset, computerName, serialNumber, dept, status, signal
- **Process:** เรียก GET `/agents/status`; สร้าง query limit/offset, computer_name, serial_no, dept และ status ตามค่าที่ส่งมา; ส่ง signal ให้ HTTP client
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-getagentstatustotals"></a>

### `getAgentStatusTotals()`

[src/services/agentService.js:19](../src/services/agentService.js#L19)

**รูปแบบในซอร์ส:** `function getAgentStatusTotals({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/agents/totals/status`; อ่านจำนวนสถานะที่ Backend คำนวณ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-getagentwaitingforrestart"></a>

### `getAgentWaitingForRestart()`

[src/services/agentService.js:24](../src/services/agentService.js#L24)

**รูปแบบในซอร์ส:** `function getAgentWaitingForRestart({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/agents/waiting-for-restart`; อ่านรายการรอเริ่มเครื่องใหม่
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-getagentwaitingforupdate"></a>

### `getAgentWaitingForUpdate()`

[src/services/agentService.js:27](../src/services/agentService.js#L27)

**รูปแบบในซอร์ส:** `function getAgentWaitingForUpdate({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/agents/waiting-for-update`; อ่านรายการรออัปเดต Agent
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="module-src-services-auditservice-js"></a>

## src/services/auditService.js

[src/services/auditService.js](../src/services/auditService.js)

**เชื่อมกับ:** [`./cachedRequests`](11-cache-and-datetime.md#module-src-services-cachedrequests-js)

**ฟังก์ชัน:** [`readPrograms()`](#fn-readprograms), [`mutatePrograms()`](#fn-mutateprograms), [`getProgramAuditPage()`](#fn-getprogramauditpage), [`getProgramsReports()`](#fn-getprogramsreports), [`getTotalAuditPrograms()`](#fn-gettotalauditprograms), [`getAllComputersProgramReports()`](#fn-getallcomputersprogramreports), [`getRequiredInstallPrograms()`](#fn-getrequiredinstallprograms), [`getSpecificComputersProgramReports()`](#fn-getspecificcomputersprogramreports), [`getAllMasterPrograms()`](#fn-getallmasterprograms), [`getTotalMasterPrograms()`](#fn-gettotalmasterprograms), [`getExpiredMasterPrograms()`](#fn-getexpiredmasterprograms), [`expireProgram()`](#fn-expireprogram), [`activateProgram()`](#fn-activateprogram), [`allowProgramForAllComputers()`](#fn-allowprogramforallcomputers), [`requireProgramOnAllComputers()`](#fn-requireprogramonallcomputers), [`revokeProgramForAllComputers()`](#fn-revokeprogramforallcomputers), [`revokeProgramForSpecificComputers()`](#fn-revokeprogramforspecificcomputers), [`removeProgramAudit()`](#fn-removeprogramaudit), [`revokeProgramPrivilege()`](#fn-revokeprogramprivilege), [`insertProgramPrivilegesByComputer()`](#fn-insertprogramprivilegesbycomputer)

<a id="fn-readprograms"></a>

### `readPrograms()`

[src/services/auditService.js:3](../src/services/auditService.js#L3)

**รูปแบบในซอร์ส:** `(path, options = {}) =>`

- **Input:** path และ options
- **Process:** เรียก cachedRead โดยกำหนด tag programs ให้ผลอ่านทุก endpoint ใน auditService
- **Output:** Promise ข้อมูลจาก cache ร่วมหรือ API

**เรียก/เชื่อมโยง:** [`cachedRead()`](11-cache-and-datetime.md#fn-cachedread)

<a id="fn-mutateprograms"></a>

### `mutatePrograms()`

[src/services/auditService.js:4](../src/services/auditService.js#L4)

**รูปแบบในซอร์ส:** `(path, options) =>`

- **Input:** path และ options
- **Process:** ส่งคำสั่งผ่าน mutateAndInvalidate โดยระบุ tag programs
- **Output:** ผลคำสั่ง; cache หมวด programs ถูกล้างเมื่อสำเร็จ

**เรียก/เชื่อมโยง:** [`mutateAndInvalidate()`](11-cache-and-datetime.md#fn-mutateandinvalidate)

<a id="fn-getprogramauditpage"></a>

### `getProgramAuditPage()`

[src/services/auditService.js:6](../src/services/auditService.js#L6)

**รูปแบบในซอร์ส:** `function getProgramAuditPage({ limit = 5, offset = 0, search = '', violationType, signal } = {})`

- **Input:** limit, offset, search, violationType, signal
- **Process:** เรียก GET `/audit/program-page`; ส่ง limit เริ่มต้น 5, offset, search และ violationType เฉพาะ 1–4; ใช้ทั้งคิวและจำนวนสรุป; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-getprogramsreports"></a>

### `getProgramsReports()`

[src/services/auditService.js:13](../src/services/auditService.js#L13)

**รูปแบบในซอร์ส:** `function getProgramsReports({ limit = 5, offset = 0, search = "", violationType, signal } = {})`

- **Input:** limit, offset, search, violationType, signal
- **Process:** เรียก GET `/audit/report-programs`; ส่ง limit/offset/search และ violationType 1–4 สำหรับรายการรายงานแบบแยก endpoint; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-gettotalauditprograms"></a>

### `getTotalAuditPrograms()`

[src/services/auditService.js:27](../src/services/auditService.js#L27)

**รูปแบบในซอร์ส:** `function getTotalAuditPrograms({ search = "", violationType, signal } = {})`

- **Input:** search, violationType, signal
- **Process:** เรียก GET `/audit/total-programs`; ส่ง search และ violationType 1–4 เมื่อมี; ไม่ส่ง query ว่าง; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-getallcomputersprogramreports"></a>

### `getAllComputersProgramReports()`

[src/services/auditService.js:42](../src/services/auditService.js#L42)

**รูปแบบในซอร์ส:** `function getAllComputersProgramReports({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/program-reports/all-computers`; อ่าน Master ของโปรแกรมอนุญาตทุกเครื่องโดยไม่บังคับติดตั้ง; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-getrequiredinstallprograms"></a>

### `getRequiredInstallPrograms()`

[src/services/auditService.js:46](../src/services/auditService.js#L46)

**รูปแบบในซอร์ส:** `function getRequiredInstallPrograms({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/program-reports/required-install`; อ่าน Master ของโปรแกรมบังคับติดตั้งทุกเครื่อง; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-getspecificcomputersprogramreports"></a>

### `getSpecificComputersProgramReports()`

[src/services/auditService.js:50](../src/services/auditService.js#L50)

**รูปแบบในซอร์ส:** `function getSpecificComputersProgramReports({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/program-reports/specific-computers`; อ่านโปรแกรมและสิทธิ์รายเครื่อง; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-getallmasterprograms"></a>

### `getAllMasterPrograms()`

[src/services/auditService.js:54](../src/services/auditService.js#L54)

**รูปแบบในซอร์ส:** `function getAllMasterPrograms({ limit, offset, signal } = {})`

- **Input:** limit, offset, signal
- **Process:** เรียก GET `/program-reports/master-programs`; เพิ่ม limit/offset เฉพาะเมื่อเป็นจำนวนเต็ม; หากไม่ส่งให้อ่านรายการทั้งหมดตาม API; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-gettotalmasterprograms"></a>

### `getTotalMasterPrograms()`

[src/services/auditService.js:64](../src/services/auditService.js#L64)

**รูปแบบในซอร์ส:** `function getTotalMasterPrograms({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/program-reports/master-programs/total`; อ่านจำนวน Master; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-getexpiredmasterprograms"></a>

### `getExpiredMasterPrograms()`

[src/services/auditService.js:68](../src/services/auditService.js#L68)

**รูปแบบในซอร์ส:** `function getExpiredMasterPrograms({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/program-reports/expired-programs`; อ่านโปรแกรมที่ยกเลิกใช้งาน; ผ่าน readPrograms จึงใช้ cache หมวด programs
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`readPrograms()`](#fn-readprograms)

<a id="fn-expireprogram"></a>

### `expireProgram()`

[src/services/auditService.js:72](../src/services/auditService.js#L72)

**รูปแบบในซอร์ส:** `function expireProgram(programId)`

- **Input:** programId
- **Process:** เรียก PUT `/programs/{programId}/expire`; ยกเลิกใช้งาน โดย Backend จัดการ is_expired/Audit; ผ่าน mutatePrograms จึงล้าง cache programs หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-activateprogram"></a>

### `activateProgram()`

[src/services/auditService.js:78](../src/services/auditService.js#L78)

**รูปแบบในซอร์ส:** `function activateProgram(programId)`

- **Input:** programId
- **Process:** เรียก PUT `/programs/{programId}/activate`; กลับไปใช้งานตามนโยบายของ Backend; ผ่าน mutatePrograms จึงล้าง cache programs หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-allowprogramforallcomputers"></a>

### `allowProgramForAllComputers()`

[src/services/auditService.js:84](../src/services/auditService.js#L84)

**รูปแบบในซอร์ส:** `function allowProgramForAllComputers(programId)`

- **Input:** programId
- **Process:** เรียก PUT `/program-privileges/{programId}/all-computers`; อนุญาตทุกเครื่องโดยไม่บังคับติดตั้ง (flag 0); ผ่าน mutatePrograms จึงล้าง cache programs หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-requireprogramonallcomputers"></a>

### `requireProgramOnAllComputers()`

[src/services/auditService.js:90](../src/services/auditService.js#L90)

**รูปแบบในซอร์ส:** `function requireProgramOnAllComputers(programId)`

- **Input:** programId
- **Process:** เรียก PUT `/program-privileges/{programId}/require-all-computers`; กำหนดนโยบายบังคับติดตั้ง (flag 1); ไม่ใช่คำสั่งติดตั้งอัตโนมัติ; ผ่าน mutatePrograms จึงล้าง cache programs หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-revokeprogramforallcomputers"></a>

### `revokeProgramForAllComputers()`

[src/services/auditService.js:96](../src/services/auditService.js#L96)

**รูปแบบในซอร์ส:** `function revokeProgramForAllComputers(programId)`

- **Input:** programId
- **Process:** เรียก PUT `/program-privileges/{programId}/revoke-all-computers`; ถอนสิทธิ์ทุกเครื่องตามเงื่อนไข Backend; ผ่าน mutatePrograms จึงล้าง cache programs หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-revokeprogramforspecificcomputers"></a>

### `revokeProgramForSpecificComputers()`

[src/services/auditService.js:102](../src/services/auditService.js#L102)

**รูปแบบในซอร์ส:** `function revokeProgramForSpecificComputers(programId)`

- **Input:** programId
- **Process:** เรียก PUT `/program-privileges/{programId}/revoke-specific-computers`; ถอนสิทธิ์รายเครื่องทั้งหมดของกลุ่มตามเงื่อนไข Backend; ผ่าน mutatePrograms จึงล้าง cache programs หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-removeprogramaudit"></a>

### `removeProgramAudit()`

[src/services/auditService.js:108](../src/services/auditService.js#L108)

**รูปแบบในซอร์ส:** `function removeProgramAudit(programId, violationType)`

- **Input:** programId, violationType
- **Process:** เรียก DELETE `/program-reports/{programId}/audit`; เพิ่ม ?violationType=1 เฉพาะ argument ที่เป็นเลข 1; กรณีอื่นไม่มี query นี้; ล้าง cache หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-revokeprogramprivilege"></a>

### `revokeProgramPrivilege()`

[src/services/auditService.js:116](../src/services/auditService.js#L116)

**รูปแบบในซอร์ส:** `function revokeProgramPrivilege({ programId, serialNo })`

- **Input:** programId, serialNo
- **Process:** เรียก DELETE `/program-privileges/{programId}/{serialNo}`; ตรวจ serialNo ไม่ว่าง trim และ encode ก่อนส่ง; ข้อมูลไม่ครบ throw Error; ล้าง cache หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="fn-insertprogramprivilegesbycomputer"></a>

### `insertProgramPrivilegesByComputer()`

[src/services/auditService.js:126](../src/services/auditService.js#L126)

**รูปแบบในซอร์ส:** `function insertProgramPrivilegesByComputer(payload)`

- **Input:** payload
- **Process:** เรียก POST `/program-privileges`; ส่ง payload JSON พร้อม Content-Type; ผู้เรียกกำหนด programId กับ serialNo; ล้าง cache หลังสำเร็จ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutatePrograms()`](#fn-mutateprograms)

<a id="module-src-services-computerservice-js"></a>

## src/services/computerService.js

[src/services/computerService.js](../src/services/computerService.js)

**เชื่อมกับ:** [`./httpClient`](#module-src-services-httpclient-js)

**ฟังก์ชัน:** [`getProgramPermissionComputers()`](#fn-getprogrampermissioncomputers), [`getComputers()`](#fn-getcomputers), [`searchComputers()`](#fn-searchcomputers), [`getComputerTotal()`](#fn-getcomputertotal), [`updateComputer()`](#fn-updatecomputer)

<a id="fn-getprogrampermissioncomputers"></a>

### `getProgramPermissionComputers()`

[src/services/computerService.js:3](../src/services/computerService.js#L3)

**รูปแบบในซอร์ส:** `function getProgramPermissionComputers({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/computersAll`; อ่านเครื่องสำหรับตัวเลือกกำหนดสิทธิ์ ไม่ใช้ cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-getcomputers"></a>

### `getComputers()`

[src/services/computerService.js:7](../src/services/computerService.js#L7)

**รูปแบบในซอร์ส:** `function getComputers({ limit, offset })`

- **Input:** limit, offset
- **Process:** เรียก GET `/computers`; สร้าง query limit/offset สำหรับหน้าเครื่อง
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-searchcomputers"></a>

### `searchComputers()`

[src/services/computerService.js:12](../src/services/computerService.js#L12)

**รูปแบบในซอร์ส:** `function searchComputers({ fields, value })`

- **Input:** fields, value
- **Process:** เรียก GET `/computers/search`; ส่ง fields/value ที่ encode ด้วย URLSearchParams; การจับคู่ข้อความเกิดที่ Backend
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-getcomputertotal"></a>

### `getComputerTotal()`

[src/services/computerService.js:17](../src/services/computerService.js#L17)

**รูปแบบในซอร์ส:** `function getComputerTotal()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** เรียก GET `/computers/totals`; อ่านจำนวนเครื่อง; หน้า Computers ใช้ count_computer
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-updatecomputer"></a>

### `updateComputer()`

[src/services/computerService.js:21](../src/services/computerService.js#L21)

**รูปแบบในซอร์ส:** `function updateComputer(serialNumber, payload)`

- **Input:** serialNumber, payload
- **Process:** เรียก PUT `/computers/{serialNo}`; encode serialNo เป็นส่วน path และส่ง payload เป็น JSON พร้อม Content-Type
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="module-src-services-departmentservice-js"></a>

## src/services/departmentService.js

[src/services/departmentService.js](../src/services/departmentService.js)

ต้องมี departments.json ของ Backend อยู่ข้างกันตอน Vite อ่าน import; getDepartments ปัจจุบันไม่ fetch API

**เชื่อมกับ:** [`./httpClient`](#module-src-services-httpclient-js), `../../../windows-checklist-backend/departments.json`

**ฟังก์ชัน:** [`getDepartments()`](#fn-getdepartments)

<a id="fn-getdepartments"></a>

### `getDepartments()`

[src/services/departmentService.js:7](../src/services/departmentService.js#L7)

**รูปแบบในซอร์ส:** `function getDepartments()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** คืนรายการ departments.json ที่ import จากโปรเจกต์ Backend ข้างกัน; โค้ด fetch ในไฟล์ถูก comment ไว้
- **Output:** Promise ของรายการแผนกในไฟล์ ไม่ใช่คำขอ HTTP ปัจจุบัน

<a id="module-src-services-hardwarereportservice-js"></a>

## src/services/hardwareReportService.js

[src/services/hardwareReportService.js](../src/services/hardwareReportService.js)

**เชื่อมกับ:** [`./httpClient`](#module-src-services-httpclient-js), [`./cachedRequests`](11-cache-and-datetime.md#module-src-services-cachedrequests-js)

**ฟังก์ชัน:** [`getHardwarePendingCounts()`](#fn-gethardwarependingcounts), [`reportPath()`](#fn-reportpath), [`getHardwarePendingReports()`](#fn-gethardwarependingreports), [`getHardwareChangeHistory()`](#fn-gethardwarechangehistory), [`getHardwareChangeHistoryByComputer()`](#fn-gethardwarechangehistorybycomputer), [`approveHardwarePendingReport()`](#fn-approvehardwarependingreport), [`deleteHardwareHistory()`](#fn-deletehardwarehistory)

<a id="fn-gethardwarependingcounts"></a>

### `getHardwarePendingCounts()`

[src/services/hardwareReportService.js:4](../src/services/hardwareReportService.js#L4)

**รูปแบบในซอร์ส:** `function getHardwarePendingCounts({ signal } = {})`

- **Input:** signal
- **Process:** เรียก GET `/hardware-reports/pending-counts`; ผ่าน cachedRead พร้อม tags hardware:ram และ hardware:storage
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`cachedRead()`](11-cache-and-datetime.md#fn-cachedread)

<a id="fn-reportpath"></a>

### `reportPath()`

[src/services/hardwareReportService.js:8](../src/services/hardwareReportService.js#L8)

**รูปแบบในซอร์ส:** `function reportPath(reportType, suffix)`

- **Input:** reportType และ suffix
- **Process:** ยอมรับเฉพาะ ram หรือ storage; ประเภทอื่น throw Error; ประกอบ path กลางของรายงาน
- **Output:** ข้อความ path หรือ Error

<a id="fn-gethardwarependingreports"></a>

### `getHardwarePendingReports()`

[src/services/hardwareReportService.js:16](../src/services/hardwareReportService.js#L16)

**รูปแบบในซอร์ส:** `function getHardwarePendingReports(reportType, options = {})`

- **Input:** reportType, options
- **Process:** เรียก GET `/hardware-reports/{reportType}/pending`; ใช้ reportPath ตรวจ ram/storage แล้วอ่านตรง ไม่ผ่าน TTL cache
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson), [`reportPath()`](#fn-reportpath)

<a id="fn-gethardwarechangehistory"></a>

### `getHardwareChangeHistory()`

[src/services/hardwareReportService.js:20](../src/services/hardwareReportService.js#L20)

**รูปแบบในซอร์ส:** `function getHardwareChangeHistory(reportType, { limit = 10, offset = 0, search = '', signal, } = {})`

- **Input:** reportType, limit, offset, search, signal
- **Process:** เรียก GET `/hardware-reports/{reportType}/history`; ส่ง limit เริ่มต้น 10, offset เริ่มต้น 0 และ search ที่ trim แล้ว; ส่ง signal
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson), [`reportPath()`](#fn-reportpath)

<a id="fn-gethardwarechangehistorybycomputer"></a>

### `getHardwareChangeHistoryByComputer()`

[src/services/hardwareReportService.js:31](../src/services/hardwareReportService.js#L31)

**รูปแบบในซอร์ส:** `function getHardwareChangeHistoryByComputer( reportType, computerId, { limit = 12, offset = 0, signal } = {}, )`

- **Input:** reportType, computerId, limit, offset, signal
- **Process:** เรียก GET `/hardware-reports/{reportType}/history/{computerId}`; ส่ง limit เริ่มต้น 12 และ offset เริ่มต้น 0 สำหรับ popup
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson), [`reportPath()`](#fn-reportpath)

<a id="fn-approvehardwarependingreport"></a>

### `approveHardwarePendingReport()`

[src/services/hardwareReportService.js:40](../src/services/hardwareReportService.js#L40)

**รูปแบบในซอร์ส:** `function approveHardwarePendingReport(reportType, auditId, options = {})`

- **Input:** reportType, auditId, options
- **Process:** เรียก DELETE `/hardware-reports/{reportType}/audits/{auditId}`; ผ่าน mutateAndInvalidate เพื่อล้าง cache หมวดอุปกรณ์หลังสำเร็จ; คำสั่งนี้ลบ Audit รอตรวจสอบ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutateAndInvalidate()`](11-cache-and-datetime.md#fn-mutateandinvalidate), [`reportPath()`](#fn-reportpath)

<a id="fn-deletehardwarehistory"></a>

### `deleteHardwareHistory()`

[src/services/hardwareReportService.js:47](../src/services/hardwareReportService.js#L47)

**รูปแบบในซอร์ส:** `function deleteHardwareHistory(reportType, computerId, hardwareId, options = {})`

- **Input:** reportType, computerId, hardwareId, options
- **Process:** เรียก DELETE `/hardware-reports/{reportType}/history/{computerId}/{hardwareId}`; ล้าง cache หมวดอุปกรณ์หลังสำเร็จ; Backend เป็นผู้ตรวจเงื่อนไขการลบ
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`mutateAndInvalidate()`](11-cache-and-datetime.md#fn-mutateandinvalidate), [`reportPath()`](#fn-reportpath)

<a id="module-src-services-hardwareservice-js"></a>

## src/services/hardwareService.js

[src/services/hardwareService.js](../src/services/hardwareService.js)

resourcePaths ใช้หมวด cpus/rams/storages/gpus/network/programs/battery/printer/display; ID ใน path คือ computerId

**เชื่อมกับ:** [`./httpClient`](#module-src-services-httpclient-js)

**ฟังก์ชัน:** [`getComputerHardware()`](#fn-getcomputerhardware), [`getCpus()`](#fn-getcpus), [`getRams()`](#fn-getrams), [`getStorages()`](#fn-getstorages), [`getGpus()`](#fn-getgpus), [`getNetwork()`](#fn-getnetwork), [`getPrograms()`](#fn-getprograms), [`getBattery()`](#fn-getbattery), [`getPrinters()`](#fn-getprinters), [`getDisplays()`](#fn-getdisplays)

<a id="fn-getcomputerhardware"></a>

### `getComputerHardware()`

[src/services/hardwareService.js:10](../src/services/hardwareService.js#L10)

**รูปแบบในซอร์ส:** `function getComputerHardware(resource, computerId, options)`

- **Input:** resource, computerId และ options
- **Process:** ตรวจ resource อยู่ใน resourcePaths; ประเภทไม่รองรับ throw Error; encode computerId และส่ง requestJson
- **Output:** Promise ข้อมูลหมวดอุปกรณ์ของเครื่อง

**เรียก/เชื่อมโยง:** [`requestJson()`](#fn-requestjson)

<a id="fn-getcpus"></a>

### `getCpus()`

[src/services/hardwareService.js:23](../src/services/hardwareService.js#L23)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/cpus/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource cpus; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getrams"></a>

### `getRams()`

[src/services/hardwareService.js:24](../src/services/hardwareService.js#L24)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/rams/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource rams; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getstorages"></a>

### `getStorages()`

[src/services/hardwareService.js:25](../src/services/hardwareService.js#L25)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/storages/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource storages; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getgpus"></a>

### `getGpus()`

[src/services/hardwareService.js:26](../src/services/hardwareService.js#L26)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/gpus/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource gpus; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getnetwork"></a>

### `getNetwork()`

[src/services/hardwareService.js:27](../src/services/hardwareService.js#L27)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/network/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource network; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getprograms"></a>

### `getPrograms()`

[src/services/hardwareService.js:28](../src/services/hardwareService.js#L28)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/programs/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource programs; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getbattery"></a>

### `getBattery()`

[src/services/hardwareService.js:29](../src/services/hardwareService.js#L29)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/battery/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource battery; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getprinters"></a>

### `getPrinters()`

[src/services/hardwareService.js:30](../src/services/hardwareService.js#L30)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/printer/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource printer; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="fn-getdisplays"></a>

### `getDisplays()`

[src/services/hardwareService.js:31](../src/services/hardwareService.js#L31)

**รูปแบบในซอร์ส:** `(computerId, options) =>`

- **Input:** computerId, options
- **Process:** เรียก GET `/display/{computerId}`; ส่งต่อ getComputerHardware โดยระบุ resource display; ไม่ใช้ TTL cache ร่วม
- **Output:** Promise ของข้อมูล JSON จาก API; คำสั่งที่ไม่มีเนื้อหาตอบกลับได้ undefined

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](#fn-getcomputerhardware)

<a id="module-src-services-httpclient-js"></a>

## src/services/httpClient.js

[src/services/httpClient.js](../src/services/httpClient.js)

**ฟังก์ชัน:** [`buildUrl()`](#fn-buildurl), [`errorMessage()`](#fn-errormessage), [`requestJson()`](#fn-requestjson)

<a id="fn-buildurl"></a>

### `buildUrl()`

[src/services/httpClient.js:3](../src/services/httpClient.js#L3)

**รูปแบบในซอร์ส:** `function buildUrl(baseUrl, path)`

- **Input:** baseUrl และ path ตามลำดับ
- **Process:** ตัด / ท้าย baseUrl และ / ต้น path ก่อนต่อ URL
- **Output:** URL ที่ใช้ fetch

<a id="fn-errormessage"></a>

### `errorMessage()`

[src/services/httpClient.js:7](../src/services/httpClient.js#L7)

**รูปแบบในซอร์ส:** `async function errorMessage(response)`

- **Input:** Response ที่ HTTP ไม่สำเร็จ
- **Process:** ลองอ่าน JSON แล้วใช้ message หรือ error หรือแปลง object เป็นข้อความ; ถ้าอ่านไม่ได้ใช้ statusText
- **Output:** ข้อความอธิบายข้อผิดพลาด

<a id="fn-requestjson"></a>

### `requestJson()`

[src/services/httpClient.js:17](../src/services/httpClient.js#L17)

**รูปแบบในซอร์ส:** `async function requestJson(path, options = {})`

- **Input:** path และ options รวม baseURL/method/body/headers/signal
- **Process:** สร้าง URL และ fetch; เพิ่ม Accept: application/json; HTTP ไม่สำเร็จ throw Error; 204 หรือ content-length 0 คืน undefined; ตรวจ content-type ก่อนอ่าน JSON
- **Output:** Promise ข้อมูล JSON หรือ undefined; reject เมื่อ HTTP/เครือข่าย/การอ่าน JSON ล้มเหลว

**เรียก/เชื่อมโยง:** [`buildUrl()`](#fn-buildurl), [`errorMessage()`](#fn-errormessage)

[กลับสารบัญ](00-index.md)
