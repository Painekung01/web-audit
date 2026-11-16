# 11 — Cache และการจัดรูปแบบวันเวลา

[สารบัญ](00-index.md)

## Cache แต่ละชั้น

Cache ในส่วนนี้เก็บในหน่วยความจำของแท็บ ไม่ใช่ฐานข้อมูลและไม่ใช่ localStorage การ reload หน้าใหม่จะสร้าง cache ใหม่

| ข้อมูล | วิธีเก็บ / อายุ | เมื่อใดล้างหรือโหลดใหม่ |
|---|---|---|
| การอ่านผ่าน auditService | cache ร่วม TTL 30 วินาที สูงสุด 100 key | mutation สำเร็จและ event หมวด programs |
| จำนวนคิวฮาร์ดแวร์ | cache ร่วม tag hardware:ram/storage | คำสั่งอุปกรณ์สำเร็จและ hardware-status-changed |
| pending/history ฮาร์ดแวร์ | ไม่ผ่าน TTL cache; component เก็บผลใน state | effect การค้นหา เปลี่ยนหน้า หรือ reload ของเจ้าของหน้า |
| รายการ Agent | ไม่ผ่าน TTL cache; state ของหน้า | effect เมื่อพารามิเตอร์เปลี่ยน/หน้า mount |
| รายการเครื่อง | Map ของ Computers ไม่มี TTL | บันทึกเครื่องสำเร็จ หรือ component ถูกสร้างใหม่ |

## ลำดับผลอ่านร่วม

1. key ของ cache ร่วมคือ path รวม query; ถ้ามีค่าที่ยังไม่หมดอายุ คืนสำเนาโดยไม่ fetch
2. ถ้ามีคำขอ key เดียวกันกำลังโหลด ใช้ Promise ร่วมแล้วคืนสำเนาแยกให้ผู้รอ
3. สำเร็จและไม่ใช่ undefined จึงเก็บค่า; error ไม่ถูกเก็บ
4. เกิน 100 entry ลบรายการเก่าสุดตามลำดับ Map; การอ่านค่าที่ใช้ได้ขยับรายการไปท้าย
5. invalidate ตาม tag ลบผลอ่านและทำเครื่องหมายคำขอเก่าที่ยังทำอยู่ ผลเก่าไม่ถูกนำกลับมาเก็บ

ผู้รอหนึ่งราย abort ไม่ได้ยกเลิก shared fetch ของผู้รอรายอื่น; รายที่ abort ได้ AbortError ส่วนผลที่ถูก invalidate ระหว่างโหลดก็ได้ AbortError แทนข้อมูลที่หมดอายุแล้ว

## Event ที่เชื่อมหลายหน้า

| Event | ส่วนที่เกี่ยวข้อง |
|---|---|
| program-status-changed | ล้าง cache programs; รายการโปรแกรมและจำนวนเมนูโหลดใหม่ |
| program-privilege-revoked | ล้าง cache programs; รายการสิทธิ์เฉพาะเครื่องโหลดใหม่ |
| hardware-status-changed | ล้าง cache ของ RAM/Storage และรีเฟรชจำนวนงานที่เมนู |
| focus / visibilitychange | ResponsiveDrawer ตรวจการมองเห็นก่อนโหลดจำนวนใหม่ |

## วันเวลา: คงส่วนประกอบที่ API ส่งมา

`parseDatabaseDateTime` อ่านตัวเลขปี/เดือน/วัน/เวลาและตรวจความถูกต้อง แม้ข้อความลงท้าย Z หรือ offset ฟังก์ชันนี้ไม่เลื่อนเขตเวลาตาม suffix จากนั้น formatter สร้าง Date UTC จากส่วนประกอบเพื่อจัดรูปแบบโดยคงเลขเวลาเดิม นี่คือพฤติกรรมของ Frontend ไม่ใช่ข้อสรุปว่าฐานข้อมูลทั้งระบบเก็บเขตเวลาใด

`formatThaiDateTime` ใช้ปีเดิมกับชื่อเดือนไทยย่อ ส่วน `formatDatabaseDateTime` ใช้ Intl locale th-TH จึงต้องแยกรูปแบบปีกับ formatter แรก การตรวจว่าเป็นวันนี้เทียบวันที่ข้อมูลกับวันที่ปัจจุบันใน Asia/Bangkok

## ไฟล์ในส่วนนี้

- [`src/services/cachedRequests.js`](#module-src-services-cachedrequests-js)
- [`src/services/readCache.js`](#module-src-services-readcache-js)
- [`src/utilities/dateTime.js`](#module-src-utilities-datetime-js)

ค่าตั้งของ cache และโครงสร้างจัดเก็บ:

[src/services/readCache.js:1](../src/services/readCache.js#L1)

```js
/** Bounded, short-lived cache for successful reads; mutations never use it. */
export function createReadCache({ ttlMs = 30_000, maxEntries = 100, now = Date.now } = {}) {
  const values = new Map();
  const pending = new Map();
  const abortError = () => new DOMException('Read cancelled or invalidated', 'AbortError');
  const clone = (value) => structuredClone(value);
```

<a id="module-src-services-cachedrequests-js"></a>

## src/services/cachedRequests.js

[src/services/cachedRequests.js](../src/services/cachedRequests.js)

**เชื่อมกับ:** [`./httpClient`](10-api-services.md#module-src-services-httpclient-js), [`./readCache`](#module-src-services-readcache-js)

**ฟังก์ชัน:** [`cachedRead()`](#fn-cachedread), [`invalidateReads()`](#fn-invalidatereads), [`mutateAndInvalidate()`](#fn-mutateandinvalidate)

<a id="fn-cachedread"></a>

### `cachedRead()`

[src/services/cachedRequests.js:6](../src/services/cachedRequests.js#L6)

**รูปแบบในซอร์ส:** `function cachedRead(path, { signal, tags = [] } = {})`

- **Input:** path และตัวเลือก signal/tags
- **Process:** ใช้ path เป็น key แล้วส่งตัวโหลด requestJson ให้ readCache.get; signal ใช้กับผู้รอ ไม่ได้ส่งไป shared fetch
- **Output:** Promise จาก cache หรือคำขอร่วม

**เรียก/เชื่อมโยง:** [`requestJson()`](10-api-services.md#fn-requestjson)

<a id="fn-invalidatereads"></a>

### `invalidateReads()`

[src/services/cachedRequests.js:11](../src/services/cachedRequests.js#L11)

**รูปแบบในซอร์ส:** `function invalidateReads(tags)`

- **Input:** tags
- **Process:** เรียก invalidate ของ cache ร่วม
- **Output:** ล้างผลอ่านตามหมวด

<a id="fn-mutateandinvalidate"></a>

### `mutateAndInvalidate()`

[src/services/cachedRequests.js:15](../src/services/cachedRequests.js#L15)

**รูปแบบในซอร์ส:** `async function mutateAndInvalidate(path, options, tags)`

- **Input:** path, options และ tags
- **Process:** รอ requestJson สำเร็จก่อน invalidateReads; ถ้า request ล้มเหลวไม่ล้าง cache จากฟังก์ชันนี้
- **Output:** ผลคำสั่ง API หรือ error

**เรียก/เชื่อมโยง:** [`requestJson()`](10-api-services.md#fn-requestjson), [`invalidateReads()`](#fn-invalidatereads)

<a id="module-src-services-readcache-js"></a>

## src/services/readCache.js

[src/services/readCache.js](../src/services/readCache.js)

**ฟังก์ชัน:** [`createReadCache()`](#fn-createreadcache), [`createReadCache.abortError()`](#fn-createreadcache-aborterror), [`createReadCache.clone()`](#fn-createreadcache-clone), [`createReadCache.subscribe()`](#fn-createreadcache-subscribe), [`createReadCache.subscribe.abort()`](#fn-createreadcache-subscribe-abort), [`createReadCache.get()`](#fn-createreadcache-get), [`createReadCache.invalidate()`](#fn-createreadcache-invalidate), [`createReadCache.invalidate.matches()`](#fn-createreadcache-invalidate-matches)

<a id="fn-createreadcache"></a>

### `createReadCache()`

[src/services/readCache.js:2](../src/services/readCache.js#L2)

**รูปแบบในซอร์ส:** `function createReadCache({ ttlMs = 30_000, maxEntries = 100, now = Date.now } = {})`

- **Input:** ttlMs เริ่มต้น 30000, maxEntries เริ่มต้น 100 และ now
- **Process:** สร้าง Map เก็บผลสำเร็จกับคำขอที่กำลังทำ; แยกผู้รอด้วย subscribe และล้างตาม tags
- **Output:** object ที่มี get และ invalidate

<a id="fn-createreadcache-aborterror"></a>

### `createReadCache.abortError()`

[src/services/readCache.js:5](../src/services/readCache.js#L5)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** สร้าง DOMException ชื่อ AbortError สำหรับคำขอที่ยกเลิกหรือถูก invalidate
- **Output:** ข้อผิดพลาด AbortError

<a id="fn-createreadcache-clone"></a>

### `createReadCache.clone()`

[src/services/readCache.js:6](../src/services/readCache.js#L6)

**รูปแบบในซอร์ส:** `(value) =>`

- **Input:** value
- **Process:** ใช้ structuredClone แยกข้อมูลของ cache และผู้เรียกออกจากกัน
- **Output:** สำเนาข้อมูล

<a id="fn-createreadcache-subscribe"></a>

### `createReadCache.subscribe()`

[src/services/readCache.js:8](../src/services/readCache.js#L8)

**รูปแบบในซอร์ส:** `function subscribe(promise, signal)`

- **Input:** promise ร่วมและ signal ของผู้เรียก
- **Process:** ผูกการยกเลิกเฉพาะผู้รอ; เมื่อสำเร็จคืนสำเนา; ถอด listener หลังจบ; ไม่ยกเลิก fetch ร่วม
- **Output:** Promise ของผู้เรียกรายนั้น

**เรียก/เชื่อมโยง:** [`createReadCache.abortError()`](#fn-createreadcache-aborterror), [`createReadCache.clone()`](#fn-createreadcache-clone)

<a id="fn-createreadcache-subscribe-abort"></a>

### `createReadCache.subscribe.abort()`

[src/services/readCache.js:11](../src/services/readCache.js#L11)

**รูปแบบในซอร์ส:** `() =>`

- **Input:** ไม่มีพารามิเตอร์
- **Process:** reject Promise ของผู้รอด้วย abortError เมื่อ signal ถูกยกเลิก
- **Output:** ผู้รอรายนั้นได้ AbortError

**เรียก/เชื่อมโยง:** [`createReadCache.abortError()`](#fn-createreadcache-aborterror)

<a id="fn-createreadcache-get"></a>

### `createReadCache.get()`

[src/services/readCache.js:20](../src/services/readCache.js#L20)

**รูปแบบในซอร์ส:** `function get(key, load, { signal, tags = [] } = {})`

- **Input:** key, load และตัวเลือก signal/tags
- **Process:** ใช้ค่าที่ยังไม่หมดอายุ; ถ้าไม่มีแชร์ pending เดิมหรือเริ่ม load ใหม่; เก็บเฉพาะผลที่ไม่ใช่ undefined; จำกัดจำนวน entry และไม่เก็บผลที่ถูก invalidate
- **Output:** Promise สำเนาข้อมูล หรือ error จากโหลด/ยกเลิก

**เรียก/เชื่อมโยง:** [`createReadCache.abortError()`](#fn-createreadcache-aborterror), [`createReadCache.subscribe()`](#fn-createreadcache-subscribe), [`createReadCache.clone()`](#fn-createreadcache-clone)

<a id="fn-createreadcache-invalidate"></a>

### `createReadCache.invalidate()`

[src/services/readCache.js:47](../src/services/readCache.js#L47)

**รูปแบบในซอร์ส:** `function invalidate(tags)`

- **Input:** tags หรือไม่ส่งเพื่อทั้งหมด
- **Process:** ลบค่าที่ tag ตรงและทำเครื่องหมาย pending ว่าหมดอายุ; ผลคำขอเก่าจึงกลับมาเก็บ cache ไม่ได้
- **Output:** cache และ pending ที่ตรงเงื่อนไขถูกยกเลิกการใช้

**เรียก/เชื่อมโยง:** [`createReadCache.invalidate.matches()`](#fn-createreadcache-invalidate-matches)

<a id="fn-createreadcache-invalidate-matches"></a>

### `createReadCache.invalidate.matches()`

[src/services/readCache.js:48](../src/services/readCache.js#L48)

**รูปแบบในซอร์ส:** `(entry) =>`

- **Input:** entry
- **Process:** ตรวจว่ารายการมี tag อย่างน้อยหนึ่งตัวตรงกับ tags; ไม่ส่ง tags ถือว่าตรงทั้งหมด
- **Output:** boolean ใช้กรองรายการที่จะล้าง

<a id="module-src-utilities-datetime-js"></a>

## src/utilities/dateTime.js

[src/utilities/dateTime.js](../src/utilities/dateTime.js)

**ฟังก์ชัน:** [`parseDatabaseDateTime()`](#fn-parsedatabasedatetime), [`databasePartsAsUtcDate()`](#fn-databasepartsasutcdate), [`formatThaiDateTime()`](#fn-formatthaidatetime), [`formatDatabaseDateTime()`](#fn-formatdatabasedatetime), [`thailandDateParts()`](#fn-thailanddateparts), [`isDatabaseDateToday()`](#fn-isdatabasedatetoday)

<a id="fn-parsedatabasedatetime"></a>

### `parseDatabaseDateTime()`

[src/utilities/dateTime.js:22](../src/utilities/dateTime.js#L22)

**รูปแบบในซอร์ส:** `function parseDatabaseDateTime(value)`

- **Input:** value ข้อความวันเวลา
- **Process:** แยกปีเดือนวันและเวลา ตรวจช่วง/วันที่จริงด้วย UTC round-trip; suffix เขตเวลาไม่ถูกนำไปเลื่อนค่า; null/รูปแบบไม่ผ่านคืน null
- **Output:** object ส่วนประกอบวันเวลา หรือ null

<a id="fn-databasepartsasutcdate"></a>

### `databasePartsAsUtcDate()`

[src/utilities/dateTime.js:63](../src/utilities/dateTime.js#L63)

**รูปแบบในซอร์ส:** `function databasePartsAsUtcDate(parts)`

- **Input:** parts ที่ parse แล้ว
- **Process:** สร้าง Date ด้วย Date.UTC จากส่วนประกอบเดิมเพื่อใช้จัดรูปแบบโดยไม่เลื่อน wall-clock
- **Output:** Date หรือ null

<a id="fn-formatthaidatetime"></a>

### `formatThaiDateTime()`

[src/utilities/dateTime.js:75](../src/utilities/dateTime.js#L75)

**รูปแบบในซอร์ส:** `function formatThaiDateTime(value)`

- **Input:** value
- **Process:** อ่านส่วนประกอบแล้วใช้ชื่อเดือนไทยย่อ พร้อมปีเดิมและเวลา; ข้อมูลไม่ถูกต้องแสดงขีดยาว
- **Output:** ข้อความ DD เดือน YYYY HH:mm

**เรียก/เชื่อมโยง:** [`parseDatabaseDateTime()`](#fn-parsedatabasedatetime)

<a id="fn-formatdatabasedatetime"></a>

### `formatDatabaseDateTime()`

[src/utilities/dateTime.js:88](../src/utilities/dateTime.js#L88)

**รูปแบบในซอร์ส:** `function formatDatabaseDateTime(value)`

- **Input:** value
- **Process:** แปลงส่วนประกอบเป็น Date UTC แล้วจัดรูปแบบด้วย Intl.DateTimeFormat locale th-TH และ timeZone UTC
- **Output:** ข้อความวันเวลาตาม locale โดยคงเวลาที่รับมา

**เรียก/เชื่อมโยง:** [`parseDatabaseDateTime()`](#fn-parsedatabasedatetime), [`databasePartsAsUtcDate()`](#fn-databasepartsasutcdate)

<a id="fn-thailanddateparts"></a>

### `thailandDateParts()`

[src/utilities/dateTime.js:99](../src/utilities/dateTime.js#L99)

**รูปแบบในซอร์ส:** `function thailandDateParts(date)`

- **Input:** date ซึ่งเป็น Date จากผู้เรียก
- **Process:** ใช้ Intl แยกปีเดือนวันของ Asia/Bangkok จาก date ที่รับมา
- **Output:** ส่วนประกอบวันที่ในประเทศไทย

<a id="fn-isdatabasedatetoday"></a>

### `isDatabaseDateToday()`

[src/utilities/dateTime.js:115](../src/utilities/dateTime.js#L115)

**รูปแบบในซอร์ส:** `function isDatabaseDateToday(value, now = new Date())`

- **Input:** value และ now
- **Process:** เทียบปีเดือนวันจาก parseDatabaseDateTime กับ thailandDateParts
- **Output:** boolean ว่าเป็นวันปัจจุบันในไทยหรือไม่

**เรียก/เชื่อมโยง:** [`parseDatabaseDateTime()`](#fn-parsedatabasedatetime), [`thailandDateParts()`](#fn-thailanddateparts)

[กลับสารบัญ](00-index.md)
