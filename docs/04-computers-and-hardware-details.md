# 04 — รายการเครื่องและรายละเอียดอุปกรณ์

[สารบัญ](00-index.md)

## ลำดับการใช้ข้อมูลเครื่อง

1. `Computers` โหลดจำนวนเครื่องและแผนก พร้อมข้อมูลหน้าปัจจุบัน
2. ไม่มีคำค้นหาให้ Backend แบ่งหน้าด้วย limit/offset; มีคำค้นหาให้ API ส่งผลค้นหาแล้วเว็บเรียงและแบ่งหน้า
3. คลิกแถว → `handleRowClick` → `ComputersDialogTest`
4. dialog เปิด session ใหม่ตาม id/serial_no และโหลด CPU, RAM, Storage, Battery, GPU, Display, Network, Programs แยกกัน
5. กดแก้ไข → form → `save` → `updateComputer` → `onSaveSuccess` → ล้าง cache หน้าเครื่องและแทนแถวใน state

## หน้าต่างที่ใช้จริง

ไฟล์ที่ใช้จริงคือ `src/dialogs/ComputersDialogTest.jsx` ตาม import ของ `Computers.jsx` แม้ชื่อจะมีคำว่า Test ไฟล์นี้เป็นหน้ารายละเอียดในเส้นทางหลัก ไม่ใช่ชุดทดสอบ ส่วน `ComputersDialog.jsx` และ component ใน `Hardwares/` เป็นชุดรุ่นเดิมที่ยังเก็บไว้

| ส่วนใน dialog ปัจจุบัน | แหล่งข้อมูล |
|---|---|
| Overview / Hardware & Profile | computer ที่ผู้ใช้เลือก และข้อมูลอุปกรณ์ที่โหลด |
| CPU, RAM, Storage, Battery, GPU, Display, Network, Programs | hardwareService ตาม computer.id |
| OS & Office | ฟิลด์ในข้อมูล computer; ไม่ได้เปลี่ยนบัญชี Microsoft ให้ผู้ใช้ |
| History | เวลาปรับปรุง/ออนไลน์ วันที่ซื้อและรับประกันของเครื่อง; ไม่ได้เรียก API ประวัติ RAM/SSD จาก section นี้ |

รายการเครื่องพิมพ์มี service และ component รุ่นเดิม แต่ไม่ได้อยู่ในหมวดที่ dialog ปัจจุบันโหลดทั้ง 8 หมวด

## ฟิลด์ที่บันทึกได้

`computer_name`, `dept`, `asset`, `location`, `status`, `status_remark`, `spec_remark`, `purchase_date`, `warranty_date`, `remark`, `remark2` ส่วน serial_no ใช้ระบุเครื่องใน path; ไม่ใช่ฟิลด์ให้เปลี่ยนผ่านฟอร์มนี้

วันที่ส่งเป็น `YYYY-MM-DD`; ค่าว่างวันที่ส่ง null ส่วนฟิลด์อื่นส่งข้อความว่างตาม formatPayloadValue การโหลดอุปกรณ์แต่ละหมวดมีสถานะข้อผิดพลาดแยกกัน จึงไม่จำเป็นต้องล้มทั้ง dialog เมื่อหมวดหนึ่งอ่านไม่ได้

## พฤติกรรมที่ต้องรู้เวลาอ่านผล

- หน้าเครื่องมี Map cache ต่อการ mount และไม่มี TTL; บันทึกสำเร็จล้าง Map นี้
- key ค้นหาปัจจุบันรวมหน้า/ขนาดหน้า/คำค้นหา แต่ไม่รวม selectedFields; เปลี่ยนเฉพาะฟิลด์ค้นหาจึงอาจได้ผลเก่าจาก Map
- หาก API รายการ/จำนวนเครื่องอ่านไม่ได้ ซอร์สมี fallback เป็น hardwareMockData; ข้อมูลที่เห็นในกรณีนี้เป็นข้อมูลจำลอง
- การเรียงหน้าเครื่องแบบปกติเรียงเฉพาะ rows ที่โหลดมาในหน้านั้น ไม่ได้เรียงทั้งฐานข้อมูล
- ใน Rams รุ่นเดิมผลรวมใช้ size ตามค่าที่ API ส่ง และ speed คำนวณด้วย Math.min; อย่าใช้ป้าย Max Speed เพียงอย่างเดียวสรุปสูตร

## ไฟล์ในส่วนนี้

- [`src/components/Computer/Computers.jsx`](#module-src-components-computer-computers-jsx)
- [`src/components/Hardwares/Battery.jsx`](#module-src-components-hardwares-battery-jsx)
- [`src/components/Hardwares/Cpus.jsx`](#module-src-components-hardwares-cpus-jsx)
- [`src/components/Hardwares/Gpus.jsx`](#module-src-components-hardwares-gpus-jsx)
- [`src/components/Hardwares/Network.jsx`](#module-src-components-hardwares-network-jsx)
- [`src/components/Hardwares/OsAndOffice.jsx`](#module-src-components-hardwares-osandoffice-jsx)
- [`src/components/Hardwares/Printers.jsx`](#module-src-components-hardwares-printers-jsx)
- [`src/components/Hardwares/Profiles.jsx`](#module-src-components-hardwares-profiles-jsx)
- [`src/components/Hardwares/Programs.jsx`](#module-src-components-hardwares-programs-jsx)
- [`src/components/Hardwares/Rams.jsx`](#module-src-components-hardwares-rams-jsx)
- [`src/components/Hardwares/Storages.jsx`](#module-src-components-hardwares-storages-jsx)
- [`src/data/hardwareMockData.js`](#module-src-data-hardwaremockdata-js)
- [`src/dialogs/ComputersDialog.jsx`](#module-src-dialogs-computersdialog-jsx)
- [`src/dialogs/ComputersDialogTest.jsx`](#module-src-dialogs-computersdialogtest-jsx)

<a id="module-src-components-computer-computers-jsx"></a>

## src/components/Computer/Computers.jsx

[src/components/Computer/Computers.jsx](../src/components/Computer/Computers.jsx)

**เชื่อมกับ:** [`../../data/hardwareMockData`](#module-src-data-hardwaremockdata-js), [`../../dialogs/ComputersDialogTest`](#module-src-dialogs-computersdialogtest-jsx), [`../../services/computerService`](10-api-services.md#module-src-services-computerservice-js), [`../../services/departmentService`](10-api-services.md#module-src-services-departmentservice-js), [`../PageTitle`](03-layout-and-shared-components.md#module-src-components-pagetitle-jsx)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`

**ฟังก์ชัน:** [`Computers()`](#fn-computers), [`Computers.handleFilterFieldChange()`](#fn-computers-handlefilterfieldchange), [`Computers.fetchComputers()`](#fn-computers-fetchcomputers), [`Computers.getTotalsComputers()`](#fn-computers-gettotalscomputers), [`Computers.loadDepartments()`](#fn-computers-loaddepartments), [`Computers.getCellValue()`](#fn-computers-getcellvalue), [`Computers.handleSort()`](#fn-computers-handlesort), [`Computers.handleRowClick()`](#fn-computers-handlerowclick), [`Computers.handleDialogClose()`](#fn-computers-handledialogclose), [`Computers.handleSaveSuccess()`](#fn-computers-handlesavesuccess)

<a id="fn-computers"></a>

### `Computers()`

[src/components/Computer/Computers.jsx:57](../src/components/Computer/Computers.jsx#L57)

**รูปแบบในซอร์ส:** `function Computers()`

- **Input:** ไม่มีพารามิเตอร์; ใช้ state คำค้นหา ฟิลด์ หน้า และขนาดหน้า
- **Process:** ควบคุมรายการเครื่อง การค้นหา การเรียงข้อมูล และการเปิดหน้ารายละเอียด; effect หน่วงคำค้นหา 300 ms ก่อนโหลดรายการ
- **Output:** หน้ารายการเครื่องและหน้าต่างรายละเอียด

**เรียก/เชื่อมโยง:** [`Computers.fetchComputers()`](#fn-computers-fetchcomputers), [`Computers.getTotalsComputers()`](#fn-computers-gettotalscomputers), [`Computers.loadDepartments()`](#fn-computers-loaddepartments), [`Computers.getCellValue()`](#fn-computers-getcellvalue), [`Computers.handleSort()`](#fn-computers-handlesort), [`Computers.handleRowClick()`](#fn-computers-handlerowclick)

<a id="fn-computers-handlefilterfieldchange"></a>

### `Computers.handleFilterFieldChange()`

[src/components/Computer/Computers.jsx:78](../src/components/Computer/Computers.jsx#L78)

**รูปแบบในซอร์ส:** `(event) =>`

- **Input:** event ของตัวเลือกฟิลด์
- **Process:** แปลงค่าข้อความคั่นจุลภาคหรือ array เป็น selectedFields แล้วกลับหน้า 1
- **Output:** state ฟิลด์ค้นหาและหน้าเปลี่ยน

<a id="fn-computers-fetchcomputers"></a>

### `Computers.fetchComputers()`

[src/components/Computer/Computers.jsx:87](../src/components/Computer/Computers.jsx#L87)

**รูปแบบในซอร์ส:** `async function fetchComputers()`

- **Input:** state คำค้นหา ฟิลด์ หน้า ขนาดหน้า และ Map ของหน้าที่เคยโหลด
- **Process:** มีคำค้นหาใช้ searchComputers และเก็บผลทั้งชุดก่อนแบ่งหน้าในเว็บ; ไม่มีคำค้นหาใช้ limit/offset จาก API; อ่าน cache ก่อนส่งคำขอ; ข้อผิดพลาดใช้ mockHardwareData
- **Output:** rows และจำนวนผลค้นหา; ข้อมูลจำลองเมื่อเข้าเงื่อนไข fallback

**เรียก/เชื่อมโยง:** [`searchComputers()`](10-api-services.md#fn-searchcomputers), [`getComputers()`](10-api-services.md#fn-getcomputers)

<a id="fn-computers-gettotalscomputers"></a>

### `Computers.getTotalsComputers()`

[src/components/Computer/Computers.jsx:167](../src/components/Computer/Computers.jsx#L167)

**รูปแบบในซอร์ส:** `async function getTotalsComputers()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** อ่าน count_computer จาก API เก็บทั้ง ref และ state; ถ้าล้มเหลวใช้จำนวน mockHardwareData
- **Output:** จำนวนเครื่องสำหรับแบ่งหน้า

**เรียก/เชื่อมโยง:** [`getComputerTotal()`](10-api-services.md#fn-getcomputertotal)

<a id="fn-computers-loaddepartments"></a>

### `Computers.loadDepartments()`

[src/components/Computer/Computers.jsx:182](../src/components/Computer/Computers.jsx#L182)

**รูปแบบในซอร์ส:** `async function loadDepartments()`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** อ่านข้อมูลแผนกจาก getDepartments; ถ้ารูปแบบไม่ถูกต้องหรืออ่านไม่ได้ใช้ mockDepartments
- **Output:** state departments

**เรียก/เชื่อมโยง:** [`getDepartments()`](10-api-services.md#fn-getdepartments)

<a id="fn-computers-getcellvalue"></a>

### `Computers.getCellValue()`

[src/components/Computer/Computers.jsx:218](../src/components/Computer/Computers.jsx#L218)

**รูปแบบในซอร์ส:** `(row, field) =>`

- **Input:** row และ field
- **Process:** กรณี dept หาแผนกด้วย id หรือ code แล้วคืน code; ฟิลด์อื่นแปลงเป็นข้อความและแทนค่าว่างด้วยข้อความว่าง
- **Output:** ข้อความสำหรับแสดงและเรียงข้อมูล

<a id="fn-computers-handlesort"></a>

### `Computers.handleSort()`

[src/components/Computer/Computers.jsx:274](../src/components/Computer/Computers.jsx#L274)

**รูปแบบในซอร์ส:** `(field) =>`

- **Input:** ชื่อฟิลด์
- **Process:** ฟิลด์เดิมสลับ asc/desc; ฟิลด์ใหม่เริ่ม asc; useMemo เรียงสำเนา rows ด้วย localeCompare ที่รองรับตัวเลข
- **Output:** sortConfig และลำดับแถวในหน้าปัจจุบัน

<a id="fn-computers-handlerowclick"></a>

### `Computers.handleRowClick()`

[src/components/Computer/Computers.jsx:286](../src/components/Computer/Computers.jsx#L286)

**รูปแบบในซอร์ส:** `(row) =>`

- **Input:** ข้อมูลเครื่องที่เลือก
- **Process:** เก็บเครื่องที่เลือกและเปิด dialog
- **Output:** selectedComputer และ dialogOpen

<a id="fn-computers-handledialogclose"></a>

### `Computers.handleDialogClose()`

[src/components/Computer/Computers.jsx:291](../src/components/Computer/Computers.jsx#L291)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** ตั้ง dialogOpen เป็น false
- **Output:** ปิดหน้าต่างรายละเอียด

<a id="fn-computers-handlesavesuccess"></a>

### `Computers.handleSaveSuccess()`

[src/components/Computer/Computers.jsx:295](../src/components/Computer/Computers.jsx#L295)

**รูปแบบในซอร์ส:** `(updatedComputer) =>`

- **Input:** updatedComputer หลังบันทึกสำเร็จ
- **Process:** ล้าง Map ของหน้าเครื่อง แล้วแทนแถวที่ serial_no ตรงกันด้วยข้อมูลที่รับมา
- **Output:** รายการบนหน้าเปลี่ยนและ cache หน้าถูกล้าง

<a id="module-src-components-hardwares-battery-jsx"></a>

## src/components/Hardwares/Battery.jsx

[src/components/Hardwares/Battery.jsx](../src/components/Hardwares/Battery.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Battery()`](#fn-battery), [`Battery.fetchStorages()`](#fn-battery-fetchstorages)

<a id="fn-battery"></a>

### `Battery()`

[src/components/Hardwares/Battery.jsx:14](../src/components/Hardwares/Battery.jsx#L14)

**รูปแบบในซอร์ส:** `function Battery({computerId})`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลแบตเตอรี่เมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม
- **Output:** ตารางแบตเตอรี่; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Battery.fetchStorages()`](#fn-battery-fetchstorages)

<a id="fn-battery-fetchstorages"></a>

### `Battery.fetchStorages()`

[src/components/Hardwares/Battery.jsx:18](../src/components/Hardwares/Battery.jsx#L18)

**รูปแบบในซอร์ส:** `async function fetchStorages()`

- **Input:** computerId จาก props
- **Process:** เรียก getBattery(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลแบตเตอรี่

**เรียก/เชื่อมโยง:** [`getBattery()`](10-api-services.md#fn-getbattery)

<a id="module-src-components-hardwares-cpus-jsx"></a>

## src/components/Hardwares/Cpus.jsx

[src/components/Hardwares/Cpus.jsx](../src/components/Hardwares/Cpus.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Cpus()`](#fn-cpus), [`Cpus.fetchCpus()`](#fn-cpus-fetchcpus)

<a id="fn-cpus"></a>

### `Cpus()`

[src/components/Hardwares/Cpus.jsx:17](../src/components/Hardwares/Cpus.jsx#L17)

**รูปแบบในซอร์ส:** `function Cpus({computerId})`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลหน่วยประมวลผลเมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม
- **Output:** ตารางหน่วยประมวลผล; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Cpus.fetchCpus()`](#fn-cpus-fetchcpus)

<a id="fn-cpus-fetchcpus"></a>

### `Cpus.fetchCpus()`

[src/components/Hardwares/Cpus.jsx:21](../src/components/Hardwares/Cpus.jsx#L21)

**รูปแบบในซอร์ส:** `async function fetchCpus()`

- **Input:** computerId จาก props
- **Process:** เรียก getCpus(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลหน่วยประมวลผล

**เรียก/เชื่อมโยง:** [`getCpus()`](10-api-services.md#fn-getcpus)

<a id="module-src-components-hardwares-gpus-jsx"></a>

## src/components/Hardwares/Gpus.jsx

[src/components/Hardwares/Gpus.jsx](../src/components/Hardwares/Gpus.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Gpus()`](#fn-gpus), [`Gpus.fetchGpus()`](#fn-gpus-fetchgpus)

<a id="fn-gpus"></a>

### `Gpus()`

[src/components/Hardwares/Gpus.jsx:13](../src/components/Hardwares/Gpus.jsx#L13)

**รูปแบบในซอร์ส:** `function Gpus({computerId})`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลการ์ดจอเมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม
- **Output:** ตารางการ์ดจอ; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Gpus.fetchGpus()`](#fn-gpus-fetchgpus)

<a id="fn-gpus-fetchgpus"></a>

### `Gpus.fetchGpus()`

[src/components/Hardwares/Gpus.jsx:17](../src/components/Hardwares/Gpus.jsx#L17)

**รูปแบบในซอร์ส:** `async function fetchGpus()`

- **Input:** computerId จาก props
- **Process:** เรียก getGpus(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลการ์ดจอ

**เรียก/เชื่อมโยง:** [`getGpus()`](10-api-services.md#fn-getgpus)

<a id="module-src-components-hardwares-network-jsx"></a>

## src/components/Hardwares/Network.jsx

[src/components/Hardwares/Network.jsx](../src/components/Hardwares/Network.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Networks()`](#fn-networks), [`Networks.fetNetworks()`](#fn-networks-fetnetworks)

<a id="fn-networks"></a>

### `Networks()`

[src/components/Hardwares/Network.jsx:14](../src/components/Hardwares/Network.jsx#L14)

**รูปแบบในซอร์ส:** `function Networks({computerId})`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลเครือข่ายเมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม
- **Output:** ตารางเครือข่าย; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Networks.fetNetworks()`](#fn-networks-fetnetworks)

<a id="fn-networks-fetnetworks"></a>

### `Networks.fetNetworks()`

[src/components/Hardwares/Network.jsx:18](../src/components/Hardwares/Network.jsx#L18)

**รูปแบบในซอร์ส:** `async function fetNetworks()`

- **Input:** computerId จาก props
- **Process:** เรียก getNetwork(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลเครือข่าย

**เรียก/เชื่อมโยง:** [`getNetwork()`](10-api-services.md#fn-getnetwork)

<a id="module-src-components-hardwares-osandoffice-jsx"></a>

## src/components/Hardwares/OsAndOffice.jsx

[src/components/Hardwares/OsAndOffice.jsx](../src/components/Hardwares/OsAndOffice.jsx)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`OsAndOffice()`](#fn-osandoffice), [`OsAndOffice.handleChange()`](#fn-osandoffice-handlechange), [`OsAndOffice.renderCellContent()`](#fn-osandoffice-rendercellcontent)

<a id="fn-osandoffice"></a>

### `OsAndOffice()`

[src/components/Hardwares/OsAndOffice.jsx:42](../src/components/Hardwares/OsAndOffice.jsx#L42)

**รูปแบบในซอร์ส:** `function OsAndOffice({ formData = {}, setFormData, departments = [], computerId })`

- **Input:** formData, setFormData, departments และ computerId
- **Process:** เลือกข้อมูลจาก formData เมื่อมีค่า มิฉะนั้นใช้ computerId; แยกตาราง OS กับ Office และเลือกชนิดเซลล์ตาม cell.type
- **Output:** ตาราง OS และ Office ใน component รุ่นเดิม

**เรียก/เชื่อมโยง:** [`OsAndOffice.renderCellContent()`](#fn-osandoffice-rendercellcontent)

<a id="fn-osandoffice-handlechange"></a>

### `OsAndOffice.handleChange()`

[src/components/Hardwares/OsAndOffice.jsx:45](../src/components/Hardwares/OsAndOffice.jsx#L45)

**รูปแบบในซอร์ส:** `(field, value) =>`

- **Input:** field และ value
- **Process:** เมื่อมี setFormData ให้คัดลอกค่าเดิมแล้วปรับเฉพาะ field นั้น
- **Output:** ค่า form ฟิลด์ที่เปลี่ยน

<a id="fn-osandoffice-rendercellcontent"></a>

### `OsAndOffice.renderCellContent()`

[src/components/Hardwares/OsAndOffice.jsx:55](../src/components/Hardwares/OsAndOffice.jsx#L55)

**รูปแบบในซอร์ส:** `(cell) =>`

- **Input:** object cell ที่มี field, value และ type
- **Process:** type เป็น select แสดงตัวเลือกแผนก; input แสดงช่องกรอก; กรณีอื่นแสดงค่า
- **Output:** เนื้อหาภายในเซลล์

**เรียก/เชื่อมโยง:** [`OsAndOffice.handleChange()`](#fn-osandoffice-handlechange)

<a id="module-src-components-hardwares-printers-jsx"></a>

## src/components/Hardwares/Printers.jsx

[src/components/Hardwares/Printers.jsx](../src/components/Hardwares/Printers.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Printer()`](#fn-printer), [`Printer.fetchStorages()`](#fn-printer-fetchstorages)

<a id="fn-printer"></a>

### `Printer()`

[src/components/Hardwares/Printers.jsx:12](../src/components/Hardwares/Printers.jsx#L12)

**รูปแบบในซอร์ส:** `function Printer({ computerId })`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลเครื่องพิมพ์เมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม
- **Output:** ตารางเครื่องพิมพ์; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Printer.fetchStorages()`](#fn-printer-fetchstorages)

<a id="fn-printer-fetchstorages"></a>

### `Printer.fetchStorages()`

[src/components/Hardwares/Printers.jsx:16](../src/components/Hardwares/Printers.jsx#L16)

**รูปแบบในซอร์ส:** `async function fetchStorages()`

- **Input:** computerId จาก props
- **Process:** เรียก getPrinters(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลเครื่องพิมพ์

**เรียก/เชื่อมโยง:** [`getPrinters()`](10-api-services.md#fn-getprinters)

<a id="module-src-components-hardwares-profiles-jsx"></a>

## src/components/Hardwares/Profiles.jsx

[src/components/Hardwares/Profiles.jsx](../src/components/Hardwares/Profiles.jsx)

**เชื่อมกับ:** [`../../utilities/dateTime`](11-cache-and-datetime.md#module-src-utilities-datetime-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Profiles()`](#fn-profiles), [`Profiles.handleChange()`](#fn-profiles-handlechange), [`Profiles.dateFormat()`](#fn-profiles-dateformat), [`Profiles.dateFormat.pad()`](#fn-profiles-dateformat-pad)

<a id="fn-profiles"></a>

### `Profiles()`

[src/components/Hardwares/Profiles.jsx:43](../src/components/Hardwares/Profiles.jsx#L43)

**รูปแบบในซอร์ส:** `function Profiles({ formData = {}, setFormData, departments = [], computerId })`

- **Input:** data/formData, setFormData และข้อมูลแผนกตาม props
- **Process:** แสดงข้อมูลประจำเครื่องและช่องแก้ไขใน component รุ่นเดิม; วันที่แสดงผ่าน dateFormat
- **Output:** ส่วนข้อมูลเครื่อง

**เรียก/เชื่อมโยง:** [`Profiles.dateFormat()`](#fn-profiles-dateformat), [`Profiles.handleChange()`](#fn-profiles-handlechange)

<a id="fn-profiles-handlechange"></a>

### `Profiles.handleChange()`

[src/components/Hardwares/Profiles.jsx:46](../src/components/Hardwares/Profiles.jsx#L46)

**รูปแบบในซอร์ส:** `(field, value) =>`

- **Input:** field และ value
- **Process:** เมื่อมี setFormData ให้คัดลอกค่าเดิมแล้วปรับเฉพาะ field นั้น
- **Output:** formData ชุดใหม่ผ่าน setter

<a id="fn-profiles-dateformat"></a>

### `Profiles.dateFormat()`

[src/components/Hardwares/Profiles.jsx:55](../src/components/Hardwares/Profiles.jsx#L55)

**รูปแบบในซอร์ส:** `(isoString) =>`

- **Input:** value วันเวลา
- **Process:** อ่านส่วนประกอบวันที่ผ่าน parseDatabaseDateTime แล้วจัดวัน/เดือน/ปีและเวลา; ค่าที่อ่านไม่ได้แสดงขีดยาว
- **Output:** ข้อความวันที่สำหรับตาราง

**เรียก/เชื่อมโยง:** [`parseDatabaseDateTime()`](11-cache-and-datetime.md#fn-parsedatabasedatetime), [`Profiles.dateFormat.pad()`](#fn-profiles-dateformat-pad)

<a id="fn-profiles-dateformat-pad"></a>

### `Profiles.dateFormat.pad()`

[src/components/Hardwares/Profiles.jsx:59](../src/components/Hardwares/Profiles.jsx#L59)

**รูปแบบในซอร์ส:** `(n) =>`

- **Input:** ตัวเลข
- **Process:** เติมศูนย์นำหน้าจนครบ 2 หลัก
- **Output:** ข้อความเลข 2 หลัก

<a id="module-src-components-hardwares-programs-jsx"></a>

## src/components/Hardwares/Programs.jsx

[src/components/Hardwares/Programs.jsx](../src/components/Hardwares/Programs.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Programs()`](#fn-programs), [`Programs.fetchGpus()`](#fn-programs-fetchgpus)

<a id="fn-programs"></a>

### `Programs()`

[src/components/Hardwares/Programs.jsx:13](../src/components/Hardwares/Programs.jsx#L13)

**รูปแบบในซอร์ส:** `function Programs({computerId})`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลโปรแกรมเมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม
- **Output:** ตารางโปรแกรม; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Programs.fetchGpus()`](#fn-programs-fetchgpus)

<a id="fn-programs-fetchgpus"></a>

### `Programs.fetchGpus()`

[src/components/Hardwares/Programs.jsx:17](../src/components/Hardwares/Programs.jsx#L17)

**รูปแบบในซอร์ส:** `async function fetchGpus()`

- **Input:** computerId จาก props
- **Process:** เรียก getPrograms(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลโปรแกรม

**เรียก/เชื่อมโยง:** [`getPrograms()`](10-api-services.md#fn-getprograms)

<a id="module-src-components-hardwares-rams-jsx"></a>

## src/components/Hardwares/Rams.jsx

[src/components/Hardwares/Rams.jsx](../src/components/Hardwares/Rams.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Rams()`](#fn-rams), [`Rams.fetchRams()`](#fn-rams-fetchrams)

<a id="fn-rams"></a>

### `Rams()`

[src/components/Hardwares/Rams.jsx:17](../src/components/Hardwares/Rams.jsx#L17)

**รูปแบบในซอร์ส:** `function Rams({computerId})`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลRAMเมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม; Rams รวม size และหา Math.min ของ speed ในข้อมูลที่รับมา
- **Output:** ตารางRAM; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Rams.fetchRams()`](#fn-rams-fetchrams)

<a id="fn-rams-fetchrams"></a>

### `Rams.fetchRams()`

[src/components/Hardwares/Rams.jsx:21](../src/components/Hardwares/Rams.jsx#L21)

**รูปแบบในซอร์ส:** `async function fetchRams()`

- **Input:** computerId จาก props
- **Process:** เรียก getRams(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลRAM

**เรียก/เชื่อมโยง:** [`getRams()`](10-api-services.md#fn-getrams)

<a id="module-src-components-hardwares-storages-jsx"></a>

## src/components/Hardwares/Storages.jsx

[src/components/Hardwares/Storages.jsx](../src/components/Hardwares/Storages.jsx)

**เชื่อมกับ:** [`../../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `react`, `@mui/material`

**ฟังก์ชัน:** [`Storages()`](#fn-storages), [`Storages.fetchStorages()`](#fn-storages-fetchstorages)

<a id="fn-storages"></a>

### `Storages()`

[src/components/Hardwares/Storages.jsx:14](../src/components/Hardwares/Storages.jsx#L14)

**รูปแบบในซอร์ส:** `function Storages({computerId})`

- **Input:** computerId และ props ตาม component
- **Process:** โหลดข้อมูลStorageเมื่อ computerId เปลี่ยน แล้วแสดงตารางในหน้าต่างรุ่นเดิม
- **Output:** ตารางStorage; ไม่ใช่ส่วนโหลดหลักของ ComputersDialogTest

**เรียก/เชื่อมโยง:** [`Storages.fetchStorages()`](#fn-storages-fetchstorages)

<a id="fn-storages-fetchstorages"></a>

### `Storages.fetchStorages()`

[src/components/Hardwares/Storages.jsx:18](../src/components/Hardwares/Storages.jsx#L18)

**รูปแบบในซอร์ส:** `async function fetchStorages()`

- **Input:** computerId จาก props
- **Process:** เรียก getStorages(computerId) แล้วเก็บแถวใน state; ชื่อฟังก์ชันภายในคงตามซอร์ส แม้บางชื่อไม่ตรงหมวด
- **Output:** state ข้อมูลStorage

**เรียก/เชื่อมโยง:** [`getStorages()`](10-api-services.md#fn-getstorages)

<a id="module-src-data-hardwaremockdata-js"></a>

## src/data/hardwareMockData.js

[src/data/hardwareMockData.js](../src/data/hardwareMockData.js)

ส่งออก mockHardwareData และ mockDepartments สำหรับ fallback ใน Computers; ไม่ใช่ข้อมูลใช้งานจริงจาก API

<a id="module-src-dialogs-computersdialog-jsx"></a>

## src/dialogs/ComputersDialog.jsx

[src/dialogs/ComputersDialog.jsx](../src/dialogs/ComputersDialog.jsx)

ชุด dialog รุ่นเดิม ไม่ใช่ตัวที่ Computers import ในเส้นทางหลักปัจจุบัน

**เชื่อมกับ:** [`../components/Hardwares/Rams`](#module-src-components-hardwares-rams-jsx), [`../components/Hardwares/Storages`](#module-src-components-hardwares-storages-jsx), [`../components/Hardwares/Cpus`](#module-src-components-hardwares-cpus-jsx), [`../components/Hardwares/Profiles`](#module-src-components-hardwares-profiles-jsx), [`../components/Hardwares/OsAndOffice`](#module-src-components-hardwares-osandoffice-jsx), [`../components/Hardwares/Gpus`](#module-src-components-hardwares-gpus-jsx), [`../components/Hardwares/Network`](#module-src-components-hardwares-network-jsx), [`../components/Hardwares/Battery`](#module-src-components-hardwares-battery-jsx), [`../components/Hardwares/Printers`](#module-src-components-hardwares-printers-jsx), [`../components/Hardwares/Programs`](#module-src-components-hardwares-programs-jsx), [`../services/computerService`](10-api-services.md#module-src-services-computerservice-js), [`../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js)

**ไลบรารี:** `@mui/material`, `react`, `@mui/x-date-pickers`, `dayjs`

**ฟังก์ชัน:** [`ComputersDialog()`](#fn-computersdialog), [`ComputersDialog.programs()`](#fn-computersdialog-programs), [`ComputersDialog.handleSave()`](#fn-computersdialog-handlesave)

<a id="fn-computersdialog"></a>

### `ComputersDialog()`

[src/dialogs/ComputersDialog.jsx:55](../src/dialogs/ComputersDialog.jsx#L55)

**รูปแบบในซอร์ส:** `function ComputersDialog({ open, computer, departments, onClose, onSaveSuccess })`

- **Input:** open, onClose, computer, departments และ callback บันทึก
- **Process:** ประกอบ dialog รุ่นเดิม แยกหมวดด้วย Hardwares components และเก็บ form; เส้นทางหลักปัจจุบันใช้ ComputersDialogTest แทน
- **Output:** dialog รุ่นเดิมที่ยังอยู่ในซอร์ส

**เรียก/เชื่อมโยง:** [`ComputersDialog.programs()`](#fn-computersdialog-programs)

<a id="fn-computersdialog-programs"></a>

### `ComputersDialog.programs()`

[src/dialogs/ComputersDialog.jsx:62](../src/dialogs/ComputersDialog.jsx#L62)

**รูปแบบในซอร์ส:** `async function programs()`

- **Input:** computer.id ที่เลือก
- **Process:** อ่านรายการโปรแกรมด้วย getPrograms แล้วเก็บใน state ของ dialog รุ่นเดิม
- **Output:** รายการโปรแกรมของเครื่องใน dialog รุ่นเดิม

**เรียก/เชื่อมโยง:** [`getPrograms()`](10-api-services.md#fn-getprograms)

<a id="fn-computersdialog-handlesave"></a>

### `ComputersDialog.handleSave()`

[src/dialogs/ComputersDialog.jsx:77](../src/dialogs/ComputersDialog.jsx#L77)

**รูปแบบในซอร์ส:** `async function handleSave()`

- **Input:** form ของ dialog รุ่นเดิม
- **Process:** เตรียมฟิลด์แก้ไขเครื่องและเรียก updateComputer; แจ้งผู้เรียกหลังสำเร็จ
- **Output:** ผลบันทึกข้อมูลเครื่องจากหน้าต่างรุ่นเดิม

**เรียก/เชื่อมโยง:** [`updateComputer()`](10-api-services.md#fn-updatecomputer)

<a id="module-src-dialogs-computersdialogtest-jsx"></a>

## src/dialogs/ComputersDialogTest.jsx

[src/dialogs/ComputersDialogTest.jsx](../src/dialogs/ComputersDialogTest.jsx)

dialog ที่ถูกเรียกจริงจาก Computers; ชื่อ Test เป็นชื่อไฟล์ ไม่ได้หมายถึงไฟล์ทดสอบ

**เชื่อมกับ:** [`../services/computerService`](10-api-services.md#module-src-services-computerservice-js), [`../services/hardwareService`](10-api-services.md#module-src-services-hardwareservice-js), [`../utilities/dateTime`](11-cache-and-datetime.md#module-src-utilities-datetime-js), [`../components/icons/RamIcon`](03-layout-and-shared-components.md#module-src-components-icons-ramicon-jsx), [`../components/icons/GpuIcon`](03-layout-and-shared-components.md#module-src-components-icons-gpuicon-jsx), [`../components/icons/DisplayIcon`](03-layout-and-shared-components.md#module-src-components-icons-displayicon-jsx)

**ไลบรารี:** `react`, `@mui/material`, `@mui/icons-material`, `dayjs`

**ฟังก์ชัน:** [`display()`](#fn-display), [`date()`](#fn-date), [`date.pad()`](#fn-date-pad), [`InfoCardTest()`](#fn-infocardtest), [`ComputersDialogSessionTest()`](#fn-computersdialogsessiontest), [`ComputersDialogSessionTest.formatPayloadValue()`](#fn-computersdialogsessiontest-formatpayloadvalue), [`ComputersDialogSessionTest.save()`](#fn-computersdialogsessiontest-save), [`ComputersDialogSessionTest.handleEdit()`](#fn-computersdialogsessiontest-handleedit), [`ComputersDialogSessionTest.handleCancelEdit()`](#fn-computersdialogsessiontest-handlecanceledit), [`ComputersDialogSessionTest.getInputValue()`](#fn-computersdialogsessiontest-getinputvalue), [`ComputersDialogSessionTest.convertNameFromDisplay()`](#fn-computersdialogsessiontest-convertnamefromdisplay), [`ComputersDialogTest()`](#fn-computersdialogtest)

<a id="fn-display"></a>

### `display()`

[src/dialogs/ComputersDialogTest.jsx:157](../src/dialogs/ComputersDialogTest.jsx#L157)

**รูปแบบในซอร์ส:** `(value) =>`

- **Input:** value
- **Process:** คืนเครื่องหมายขีดยาวเมื่อ null, undefined หรือข้อความว่าง; ค่าอื่นแปลงเป็น String
- **Output:** ข้อความสำหรับแสดงในรายละเอียดเครื่อง

<a id="fn-date"></a>

### `date()`

[src/dialogs/ComputersDialogTest.jsx:160](../src/dialogs/ComputersDialogTest.jsx#L160)

**รูปแบบในซอร์ส:** `(value) =>`

- **Input:** value วันเวลาฐานข้อมูล
- **Process:** ใช้ parseDatabaseDateTime อ่านส่วนประกอบ แล้วจัด DD/MM/YYYY HH:mm:ss; ค่าที่อ่านไม่ได้แสดงขีดยาว
- **Output:** ข้อความวันเวลาโดยไม่เลื่อนเขตเวลา

**เรียก/เชื่อมโยง:** [`parseDatabaseDateTime()`](11-cache-and-datetime.md#fn-parsedatabasedatetime), [`date.pad()`](#fn-date-pad)

<a id="fn-date-pad"></a>

### `date.pad()`

[src/dialogs/ComputersDialogTest.jsx:164](../src/dialogs/ComputersDialogTest.jsx#L164)

**รูปแบบในซอร์ส:** `(number) =>`

- **Input:** ตัวเลข
- **Process:** เติมศูนย์ด้านหน้าให้ครบ 2 หลัก
- **Output:** ข้อความเลข 2 หลัก

<a id="fn-infocardtest"></a>

### `InfoCardTest()`

[src/dialogs/ComputersDialogTest.jsx:168](../src/dialogs/ComputersDialogTest.jsx#L168)

**รูปแบบในซอร์ส:** `function InfoCardTest({ title, icon: Icon, rows, action })`

- **Input:** title, icon, rows และ props รูปแบบ
- **Process:** จัดกลุ่มหัวข้อกับแถวข้อมูลในหน้ารายละเอียด; ส่วนแสดงผลใช้ค่าจากผู้เรียก
- **Output:** กลุ่มข้อมูลบน dialog

**เรียก/เชื่อมโยง:** [`display()`](#fn-display)

<a id="fn-computersdialogsessiontest"></a>

### `ComputersDialogSessionTest()`

[src/dialogs/ComputersDialogTest.jsx:230](../src/dialogs/ComputersDialogTest.jsx#L230)

**รูปแบบในซอร์ส:** `function ComputersDialogSessionTest({ computer, departments, onClose, onSaveSuccess, })`

- **Input:** computer, departments, onClose และ onSaveSuccess
- **Process:** สร้าง form แยกต่อการเปิดเครื่อง; โหลดหมวดอุปกรณ์ทั้ง 8 ผ่าน hardwareService พร้อม AbortController; ควบคุม section และโหมดแก้ไข
- **Output:** เนื้อหาหน้ารายละเอียดและสถานะโหลดแยกหมวด

**เรียก/เชื่อมโยง:** [`getComputerHardware()`](10-api-services.md#fn-getcomputerhardware), [`date()`](#fn-date), [`display()`](#fn-display), [`ComputersDialogSessionTest.getInputValue()`](#fn-computersdialogsessiontest-getinputvalue), [`ComputersDialogSessionTest.convertNameFromDisplay()`](#fn-computersdialogsessiontest-convertnamefromdisplay)

<a id="fn-computersdialogsessiontest-formatpayloadvalue"></a>

### `ComputersDialogSessionTest.formatPayloadValue()`

[src/dialogs/ComputersDialogTest.jsx:274](../src/dialogs/ComputersDialogTest.jsx#L274)

**รูปแบบในซอร์ส:** `(value, type) =>`

- **Input:** value และ type ซึ่งใช้ date ระบุฟิลด์วันที่
- **Process:** ค่าที่เป็น falsy เปลี่ยนเป็น null เมื่อ type เป็น date หรือข้อความว่างสำหรับประเภทอื่น; วันที่มีค่าแปลงเป็น YYYY-MM-DD
- **Output:** ค่าที่ใช้ใน payload บันทึกเครื่อง

<a id="fn-computersdialogsessiontest-save"></a>

### `ComputersDialogSessionTest.save()`

[src/dialogs/ComputersDialogTest.jsx:290](../src/dialogs/ComputersDialogTest.jsx#L290)

**รูปแบบในซอร์ส:** `async function save()`

- **Input:** form ปัจจุบัน
- **Process:** สร้าง payload เฉพาะ 11 ฟิลด์ที่แก้ได้; เรียก updateComputer; สำเร็จส่ง onSaveSuccess และปิด; ล้มเหลวแสดง saveError
- **Output:** คำขอบันทึกและผลสำเร็จ/ข้อผิดพลาด

**เรียก/เชื่อมโยง:** [`ComputersDialogSessionTest.formatPayloadValue()`](#fn-computersdialogsessiontest-formatpayloadvalue), [`updateComputer()`](10-api-services.md#fn-updatecomputer)

<a id="fn-computersdialogsessiontest-handleedit"></a>

### `ComputersDialogSessionTest.handleEdit()`

[src/dialogs/ComputersDialogTest.jsx:318](../src/dialogs/ComputersDialogTest.jsx#L318)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** สลับไปส่วน Hardware & Profile และเปิดโหมดแก้ไข
- **Output:** section และ editing เปลี่ยน

<a id="fn-computersdialogsessiontest-handlecanceledit"></a>

### `ComputersDialogSessionTest.handleCancelEdit()`

[src/dialogs/ComputersDialogTest.jsx:323](../src/dialogs/ComputersDialogTest.jsx#L323)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** คืน form จาก computer เดิม ปิดโหมดแก้ไข และล้างข้อความผิดพลาด
- **Output:** ยกเลิกการแก้ไขที่ยังไม่บันทึก

<a id="fn-computersdialogsessiontest-getinputvalue"></a>

### `ComputersDialogSessionTest.getInputValue()`

[src/dialogs/ComputersDialogTest.jsx:379](../src/dialogs/ComputersDialogTest.jsx#L379)

**รูปแบบในซอร์ส:** `(key,type,formNew) =>`

- **Input:** key, type และ object formNew
- **Process:** อ่าน formNew[key]; null คืนข้อความว่าง; type เป็น date จัดด้วย dayjs เป็น YYYY-MM-DD; กรณีอื่นคืนค่าเดิม
- **Output:** ค่าที่ส่งให้ input

<a id="fn-computersdialogsessiontest-convertnamefromdisplay"></a>

### `ComputersDialogSessionTest.convertNameFromDisplay()`

[src/dialogs/ComputersDialogTest.jsx:392](../src/dialogs/ComputersDialogTest.jsx#L392)

**รูปแบบในซอร์ส:** `(name,type) =>`

- **Input:** name และ type ของจอภาพ
- **Process:** กรณีชื่อ Unknown Display ใช้ประเภท Built-in/External แทนเป็น Internal Display/External Display; กรณีอื่นเก็บชื่อที่มี
- **Output:** ชื่อจอสำหรับแสดง

<a id="fn-computersdialogtest"></a>

### `ComputersDialogTest()`

[src/dialogs/ComputersDialogTest.jsx:1000](../src/dialogs/ComputersDialogTest.jsx#L1000)

**รูปแบบในซอร์ส:** `function ComputersDialogTest({ open, computer, departments = [], onClose, onSaveSuccess, })`

- **Input:** open, computer และ props ของ session
- **Process:** คืน null เมื่อไม่เปิดหรือไม่มีเครื่อง; เมื่อเปิดสร้าง session โดยใช้ id หรือ serial_no เป็น key
- **Output:** หน้าต่างรายละเอียดที่ใช้จริงใน Hardware Record

[กลับสารบัญ](00-index.md)
