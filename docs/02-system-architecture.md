# 02 — ภาพรวมและการเชื่อมต่อระบบ

[สารบัญ](00-index.md)

## ผังการติดต่อระบบ

![ผังระบบ Audit: หน้าเว็บส่งคำขอผ่าน API ส่วนกลางเพื่ออ่านและบันทึกข้อมูลใน MariaDB](assets/audit-system-architecture.png)

ผังแสดง 3 ส่วนหลัก ได้แก่ หน้าเว็บ API ส่วนกลาง และฐานข้อมูล MariaDB พร้อมทิศทางคำขอและผลลัพธ์

[เปิดภาพขนาดเต็ม](assets/audit-system-architecture.png) · [ต้นฉบับผังระบบ](assets/audit-system-architecture.html)

| ส่วน | รับข้อมูล | หน้าที่ | ส่งออก |
|---|---|---|---|
| หน้าเว็บ Audit | การค้นหา การเลือก และคำสั่งของ IT Support | แสดงข้อมูล เก็บ state ตรวจข้อมูลเบื้องต้น และเรียก API ผ่าน service | HTTP request; ผลลัพธ์ที่จัดแสดงบนหน้า |
| API ส่วนกลาง | path, query, JSON และ ID ที่เว็บส่ง | ตรวจเงื่อนไข/สิทธิ์ ประมวลผลนโยบายและอ่านบันทึกฐานข้อมูล | HTTP response และข้อมูล JSON |
| MariaDB | คำสั่งอ่าน/บันทึกจาก Backend | จัดเก็บข้อมูลเครื่อง โปรแกรม สิทธิ์ รายการ Audit และประวัติ | แถวข้อมูลหรือผลคำสั่งกลับไป API |

หน้าเว็บไม่เชื่อม MariaDB โดยตรงและไม่มี SQL ใน service ของ Frontend การเปลี่ยน `flag`, `is_expired` หรือ Audit เกิดผ่าน Backend

## ลำดับเมื่อเปิดรายงาน

1. เบราว์เซอร์โหลด `index.html` → `main.jsx` → `App` → `ResponsiveDrawer`
2. Router เลือก component จาก path เช่น `/app-report` → `ProgramsReports`
3. component อ่าน state แล้วเรียก service ด้วย query/ID ที่ต้องใช้
4. service ส่งผ่าน `requestJson`; บางการอ่านใช้ cache ร่วมก่อน
5. API อ่านหรือบันทึก MariaDB และส่งผลกลับ
6. component รับข้อมูล จัดรูปแบบ และปรับ state ให้ React วาดหน้าจอใหม่

## ลำดับเมื่อเปลี่ยนสิทธิ์โปรแกรม

1. ผู้ใช้เลือกโปรแกรมและคำสั่ง; UI เปิดหน้าต่างยืนยัน
2. service ส่ง POST/PUT/DELETE โดยไม่ใช้ผล cache แทนคำสั่งเขียน
3. Backend เป็นผู้กำหนดขอบเขตกลุ่มโปรแกรมและจัดการข้อมูลใน transaction
4. เมื่อคำขอสำเร็จ Frontend ล้าง cache หมวด `programs` และส่ง event ให้รายการ/จำนวนโหลดใหม่
5. คำสั่งหลายรายการรายงานผลสำเร็จและล้มเหลวแยกกัน; ไม่ถือว่าทั้งชุดอยู่ใน transaction เดียว

## เส้นทางหน้าจอ

| เมนู | Path ภายใน HashRouter | Component | รายละเอียด |
|---|---|---|---|
| Hardware Record | `/hw-reports` | Computers | [รายการเครื่อง](04-computers-and-hardware-details.md) |
| Agent Active | `/agent-reports` | Agent | [สถานะ Agent](09-agent-status.md) |
| Programs Reports | `/app-report` | ProgramsReports | [คิวโปรแกรม](05-program-review-workflow.md) |
| RAM Reports | `/ram-report` | HardwareReports: ram | [ฮาร์ดแวร์](08-hardware-reports.md) |
| Storages Reports | `/ssd-report` | HardwareReports: storage | [ฮาร์ดแวร์](08-hardware-reports.md) |

`/` ส่งต่อไป `/hw-reports` และ `/agent` ส่งต่อไป `/agent-reports` ส่วนเมนูย่อยโปรแกรมเป็น state ภายในหน้า ไม่ใช่ Router path แยก

## เอกสารส่วนกลางที่เกี่ยวข้อง

- [ฐานข้อมูล](../../windows-checklist-backend/docs/01-database.md) — ความหมายตาราง ฟิลด์ และเลขสถานะ
- [เอกสาร Backend](https://github.com/forth-ems/windows-checklist-backend/tree/pdt) — การรับ Agent และ Business Logic
- [Swagger UI ของ API ในเครื่อง](http://localhost:3070/api-docs) — ต้องเปิด Backend ก่อน และเปลี่ยน host ให้ตรงเครื่องที่ใช้งาน

ค่าและจำนวนในหน้าเว็บเป็นข้อมูลที่ API ส่งมาหรือข้อมูลที่เก็บไว้ใน state/cache ณ เวลานั้น ไม่ใช่หลักฐานว่าทั้งองค์กรอัปเดตพร้อมกัน

[กลับสารบัญ](00-index.md)
