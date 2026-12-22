# Frontend Unit Tests (TDD)

เอกสารสรุปชุดทดสอบฝั่ง Frontend ทั้งหมดใน `frontend/tests/*.test.mjs` รันด้วยคำสั่ง:

```bash
npm test
```

> ปัจจุบันมีทั้งหมด **10 ไฟล์ / 37 เคสทดสอบ** (ใช้ `node --experimental-strip-types --test tests/*.test.mjs`)

---

## 1. Account & API Client (`tests/account.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/account.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 1 | `api sends GET for undefined body and POST with JSON for defined body` | `currentMember()` ยิง `GET /api/auth/session` ไม่มี body; `signIn()` ยิง `POST /api/auth/login` พร้อม `{ email, password, scope }`; `signOut()` ยิง `POST /api/auth/logout` พร้อม `{}` | ตรวจสอบว่า helper ของ auth ส่ง HTTP method, URL และ payload ถูกต้องตามสัญญา API |
| 2 | `api throws ApiError with status 0 when fetch rejects` | โยน `ApiError` ที่มี `status === 0` และข้อความแจ้งปัญหาการเชื่อมต่อ | ป้องกัน unhandled rejection และให้ UI แสดงข้อความ network error ที่เข้าใจง่ายเมื่อออฟไลน์ |
| 3 | `api maps specific backend messages and context-aware HTTP status errors` | โยน `ApiError` พร้อมข้อความภาษาไทยที่ตรงกับบริบท (`401` login vs booking, `409` register vs booking, `PRICE_CHANGED`, `CAR_CHANGED`, `429`, `500`) | ตรวจสอบการแปลงรหัส/ข้อความ error จาก backend ให้ผู้ใช้เข้าใจได้ตรงตามหน้าจอที่เรียก |
| 4 | `api throws ApiError even on HTTP 200 when payload has success: false` | โยน `ApiError` พร้อม `status === 200` และข้อความแปลของ `Pickup must be in the future` | ป้องกันกรณี backend ตอบ HTTP 200 แต่ระบุ `success: false` แล้วหลุดไปทำงานต่อเสมือนสำเร็จ |

---

## 2. Admin Reports (`tests/admin-reports.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/admin-reports.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 5 | `report presets use calendar boundaries across years and leap months` | `presetRange` คืนช่วง `{ start, end }` ที่ถูกต้องข้ามปี (`7d`, `lastMonth` ในเดือน ม.ค.) และเดือน ก.พ. ปีอธิกสุรทิน (`2024-02-29`) | ป้องกันบั๊กคำนวณช่วงวันที่ของรายงานเมื่อข้ามปีหรือเจอปีอธิกสุรทิน |
| 6 | `growth handles empty periods without manufacturing a percentage` | `reportGrowth(5, 0)` คืน `'ไม่มีฐานเปรียบเทียบ'`, `(0, 0)` คืน `'0%'`, `(0, undefined)` คืน `null`, `(15, 10)` คืน `'+50%'`, `(0, 10)` คืน `'-100%'` | ป้องกันการหารด้วยศูนย์หรือสร้างตัวเลข % หลอกตาเมื่อช่วงเปรียบเทียบไม่มีข้อมูล |

---

## 3. Booking Display (`tests/booking-display.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/booking-display.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 7 | `bookingSnapshot returns string snapshot values and falls back for missing or empty values` | คืนค่า string จาก `carSnapshot` หากมีและไม่ว่าง; หากเป็นค่าว่าง, ไม่ใช่ string หรือ `carSnapshot` เป็น `null` ให้คืนค่า `fallback` | ป้องกัน UI แสดง `undefined` หรือค่าผิดประเภทจากข้อมูล snapshot เก่า |
| 8 | `bookingCarName prefers snapshot brand and model over live car record` | คืน `'Toyota Yaris Cross'` จาก snapshot ก่อน fallback ไป `car.brand` / `car.model` | ให้ประวัติการจองแสดงชื่อรุ่นรถ ณ เวลาที่จอง แม้ข้อมูลรถปัจจุบันถูกแก้ไขในภายหลัง |
| 9 | `bookingBranch resolves snapshot fields first, then location fields, then booking timezone` | `pickup`/`dropoff` เลือกชื่อและ timezone จาก `carSnapshot` -> `location` -> `booking.timeZone` ตามลำดับ | ตรวจสอบลำดับความสำคัญของข้อมูลสาขาและ timezone สำหรับการจองแบบรับ-คืนคนละสาขา |
| 10 | `bookingMoney and bookingDate format currency and timezone-aware timestamps` | `bookingMoney('2500.5', 'THB')` มี `'2,500.5'`; `bookingDate` แสดง `09:30` สำหรับ `Asia/Tokyo` และ `07:30` สำหรับ `Asia/Bangkok` | ยืนยันการฟอร์แมตราคาและการแปลงเวลาแสดงผลตาม timezone ของสาขา |

---

## 4. Booking Time (`tests/booking-time.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/booking-time.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 11 | `booking times use the pickup timezone regardless of the visitor timezone` | `bookingInstant` แปลงวันเวลาท้องถิ่นของสาขารับรถ (`Asia/Tokyo`, `Asia/Bangkok`, `America/Los_Angeles` ทั้งช่วงปกติและ DST) เป็น ISO UTC string ที่ถูกต้อง | ป้องกันเวลาจองคลาดเคลื่อนเมื่อผู้ใช้งานเปิดเบราว์เซอร์จากคนละ timezone กับสาขา |
| 12 | `invalid calendar dates and ambiguous or missing DST times are rejected` | โยน error เมื่อใส่วันที่ไม่มีจริง (`2026-02-30`), เวลาเกิน (`25:00`), เวลาที่หายไปช่วง spring-forward (`2027-03-14 02:30`) และเวลาที่ซ้ำซ้อนช่วง fall-back (`2027-11-07 01:30`) | ป้องกันการส่งวันเวลาที่คลุมเครือหรือไม่ถูกต้องเข้าสู่ระบบจอง |

---

## 5. Bookings Management (`tests/bookings-management.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/bookings-management.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 13 | `bookingRequest prefixes /api/bookings and returns parsed JSON on success` | เรียก `/api/bookings/b1/status` ด้วย method `PATCH` และ JSON body ถูกต้อง พร้อมคืนข้อมูลสำเร็จ | ตรวจสอบ helper สำหรับหน้าแอดมินจัดการสถานะการจอง |
| 14 | `bookingRequest maps network errors, specific conflict codes, and HTTP statuses` | โยน `ApiError` สถานะ `0` เมื่อ network ล้มเหลว และแปลง `BOOKING_CHANGED`, `SCHEDULE_CONFLICT`, `INVALID_TRANSITION`, `403`, `404` เป็นข้อความภาษาไทยที่เหมาะสม | ป้องกันการอนุมัติซ้อน/ชนตารางรถโดยไม่มีแจ้งเตือนที่ชัดเจนแก่แอดมิน |

---

## 6. Car Locations (`tests/car-locations.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/rental.ts`, `src/lib/booking-time.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 15 | `branch IDs distinguish locations in the same city and invalid IDs never fall back` | เลือกสาขาตาม `id` ที่ระบุได้แม้ชื่อเมืองซ้ำกัน; ถ้า `id` ไม่พบหรือมีแค่ชื่อเมืองโดยไม่ระบุสาขาชัดเจนต้องคืน `undefined` | ป้องกันการจับคู่ผิดสาขาในเมืองเดียวกัน (เช่น มีหลายสนามบินในเมืองเดียว) |
| 16 | `one-way pickup and return use their own branch timezones` | การจองรับรถที่ LA (`10:00`) และคืนที่ NY (`18:00`) คำนวณส่วนต่างเวลาจริงได้ `5` ชั่วโมง | ยืนยันว่าระบบเช่าข้ามสาขา (one-way) คำนวณระยะเวลาด้วย timezone ของแต่ละสาขาแยกกัน |

---

## 7. Cars View & Fleet Management (`tests/cars-view.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/cars.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 17 | `all views filter the same physical units and retain empty models/offers for administration` | คัดกรองตาม location, search, status, category ได้สอดคล้องกันทั้งหน่วยรถ รุ่นรถ และข้อเสนอ โดยยังเก็บรุ่นรถที่ไม่มีคันรถไว้สำหรับหน้าแอดมิน | ให้มุมมองแอดมินจัดการรุ่นรถและฝูงรถได้ครบถ้วนแม้บางรุ่นยังไม่มีรถประจำการ |
| 18 | `returned cars appear once at their current location even with duplicate offers` | รถที่อยู่สาขา B ปรากฏที่สาขา B เพียงครั้งเดียวแม้มี offer ซ้ำ และไม่นับซ้ำที่สาขา A | ป้องกันการนับจำนวนรถซ้ำซ้อนเมื่อมีหลาย offer ในสาขาเดียวกัน |
| 19 | `unassigned cars remain discoverable and zero-stock offers do not match a vehicle status` | รถสถานะ `UNASSIGNED` ยังถูกค้นพบเมื่อกรอง `UNASSIGNED` และ offer ที่ไม่มีรถจริงไม่ถูกนับรวมเมื่อกรองสถานะรถ | แยกแยะรถที่ยังไม่ผูกสาขา/รุ่นออกจาก offer ว่างได้ถูกต้อง |
| 20 | `transfer choices require matching model, provider, country and active destination` | `transferOffers` คืนเฉพาะปลายทางที่ตรงรุ่นรถ, ผู้ให้บริการ, ประเทศ และยังเปิดใช้งานอยู่ (`isActive: true`) | ป้องกันการย้ายรถข้ามประเทศ ข้ามผู้ให้บริการ หรือย้ายไปสาขาที่ปิดแล้ว |
| 21 | `CSV exports real metadata, neutralizes formulas and escapes quotes` | ไฟล์ CSV ขึ้นต้นด้วย `\uFEFF`, เติม `'` หน้า `=SUM(A1)`, escape `"` เป็น `""`, และแสดง metadata ครบ | ป้องกัน CSV Formula Injection และให้ Excel เปิดไฟล์ภาษาไทยได้ไม่เพี้ยน |

---

## 8. Members Management (`tests/members-management.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/members-management.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 22 | `memberRequest calls /api/admin/members and maps HTTP errors` | เรียก `/api/admin/members?page=2` สำเร็จ และโยน `ApiError` พร้อมข้อความสำหรับ `404` | ตรวจสอบการเรียก API จัดการสมาชิกและการจัดการ error ฝั่งแอดมิน |
| 23 | `membersCsv exports UTF-8 BOM, neutralizes spreadsheet formulas, and escapes quotes` | CSV มี `\uFEFF`, ป้องกันสูตร `=cmd...` และ `+668...`, escape `""`, และแสดง `'เปิดใช้งาน'` / `'ระงับบัญชี'` | ป้องกันช่องโหว่ CSV injection จากชื่อ/เบอร์โทรสมาชิก และตรวจสอบการส่งออกข้อมูลภาษาไทย |
| 24 | `memberMoney and memberDate format currency and Bangkok dates` | แปลงยอดเงินและวันที่โซน `Asia/Bangkok` ออกมาเป็นข้อความที่ไม่ว่างและมีตัวเลขถูกต้อง | ยืนยันการแสดงผลข้อมูลทางการเงินและวันที่สมัครสมาชิกในตารางแอดมิน |

---

## 9. Rental Pricing (`tests/pricing.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/rental.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 25 | `same-day two-hour rental charges hourly` | เช่า 2 ชม. ในวันเดียวกัน คิดเงิน `560` และ label `'2 ชั่วโมง'` | ยืนยันการคิดค่าเช่ารายชั่วโมงพื้นฐาน |
| 26 | `return at 14:00 remains hourly; after 14:00 charges a day` | คืน `14:00` คิด `1120`; คืน `14:01` ปัดเป็น 1 วัน (`2200`) | ตรวจสอบกฎเส้นแบ่งเวลาคืนรถ `14:00` |
| 27 | `eight hours is the hourly threshold; over eight becomes one day` | 8 ชม. คิดรายชั่วโมง (`1600`); 9 ชม. คิดเป็น 1 วัน (`2500`) | ตรวจสอบเพดานชั่วโมงสูงสุด (8 ชม.) ก่อนปัดเป็นรายวัน |
| 28 | `hourly charging resumes after a full 24-hour period` | เช่า `1 วัน 1 ชั่วโมง` คิดค่าเช่า 1 วัน + 1 ชม. (`2480`) | ยืนยันการคิดเศษชั่วโมงหลังจากครบ 24 ชั่วโมงแรก |
| 29 | `wireframe's 2 days 5 hours with a 15:00 return charges 3 days` | เช่า 2 วัน 5 ชม. และคืนเวลา `15:00` ปัดคิดเป็น `3 วัน` (`6600`) | ตรวจสอบเคสอ้างอิงตาม wireframe ของระบบ |
| 30 | `an exact full-day period does not add another late-return day` | เช่า `15:00` ถึงวันถัดไป `15:00` พอดี คิด `1 วัน` (`2200`) ไม่บวกเพิ่ม | ป้องกันการคิดวันเพิ่มเมื่อคืนตรงเวลาครบ 24 ชม. แม้เวลาคืนจะเกิน `14:00` |
| 31 | `rejects invalid dates, times and non-positive rental periods` | คืน `null` เมื่อเวลาคืนเท่ากับ/ก่อนเวลารับ หรือวันที่/เวลาไม่ถูกต้อง | ป้องกันการคำนวณราคาจากช่วงเวลาที่ผิดปกติหรือติดลบ |
| 32 | `hourly subtotal is capped at the daily rate` | เช่า 5 ชม. (`5 * 300 = 1500`) แต่รายวัน `1000` ต้องคิดไม่เกิน `1000` | ป้องกันค่าเช่ารายชั่วโมงแพงกว่าค่าเช่ารายวัน |

---

## 10. Search Filters (`tests/search-filters.test.mjs`)
โมดูลที่ทดสอบ: `src/lib/rental.ts`

| ลำดับ | ชื่อเทส | ผลลัพธ์ที่คาดหวัง | จุดประสงค์ของการเทส |
| :--- | :--- | :--- | :--- |
| 33 | `selects Hokkaido from a city or an airport search` | ค้นหา `'ฮอกไกโด'`, `'สนามบิน ฮอกไกโด'`, `' ฮอกไกโด - สนามบิน '` ได้ `['ฮอกไกโด']` | ให้การค้นหาด้วยชื่อเมืองหรือชื่อสนามบินแมตช์เมืองเป้าหมายได้ยืดหยุ่น |
| 34 | `selects the city for every country's default airport` | ค้นหาด้วย `country.location` ของแต่ละประเทศต้องคืน `[country.city]` | ยืนยันว่าจุดรับรถเริ่มต้นของทุกประเทศแมตช์เมืองหลักได้ถูกต้อง |
| 35 | `uses the pickup city even when the return city differs` | ระบุรับรถ `'ฮอกไกโด'` และคืน `'โอซาก้า'` ต้องคืน `['ฮอกไกโด']` | ให้การค้นหารถว่างอ้างอิงเมืองที่รับรถเป็นหลัก |
| 36 | `country lookup returns only the requested API record` | `getCountry` คืนข้อมูลประเทศเมื่อรหัสตรงกันเท่านั้น และคืน `undefined` สำหรับ `'all'`, รหัสที่ไม่พบ หรือรายการว่าง | ป้องกันการเดาประเทศผิดพลาดเมื่อข้อมูลไม่ตรง |
| 37 | `does not infer an unrelated city for unknown or unrestricted searches` | คืน `[]` สำหรับสนามบินที่ไม่รู้จัก, ช่องค้นหาว่าง, เมืองข้ามประเทศ หรือ `country: 'all'` / `'unknown'` | ป้องกันการกรองเมืองมั่วเมื่อผู้ใช้ไม่ได้เลือกประเทศหรือค้นหาคำที่ไม่รู้จัก |
