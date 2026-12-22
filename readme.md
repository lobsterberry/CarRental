# Car Rental System

ระบบเช่ารถ CarRental ประกอบด้วย Backend REST API และ Frontend Web Application สำหรับค้นหารถตามสาขา คำนวณราคา จองรถ ดูประวัติการจอง และจัดการระบบหลังบ้านสำหรับผู้ดูแลระบบ

## โครงสร้างโปรเจกต์

- [`Backend/`](Backend/README.md) — REST API ด้วย Express, TypeScript, PostgreSQL (`pg`), Auth.js (`@auth/express`) และ Zod
- [`Frontend/`](Frontend/README.md) — เว็บแอปพลิเคชันด้วย Next.js 16 (App Router), React 19, TypeScript และ Tailwind CSS 4

## ความต้องการของระบบ

- Node.js 22 ขึ้นไป (แนะนำ 22.18+ สำหรับรันชุดทดสอบ Frontend)
- Docker และ Docker Compose (สำหรับรัน PostgreSQL, pgAdmin หรือรันบริการผ่านคอนเทนเนอร์)

## เริ่มต้นใช้งานอย่างรวดเร็ว

### 1. ตั้งค่าและรัน Backend

```bash
cd Backend
cp .env.example .env
```

แก้ไขค่าใน `Backend/.env` (เช่น `AUTH_SECRET`, `DATABASE_URL`, `POSTGRES_PASSWORD`) จากนั้นเลือกรันด้วย Docker Compose หรือรันบนเครื่อง:

**รันด้วย Docker Compose:**

```bash
docker compose up -d --wait postgres pgadmin
docker compose run --rm --build --no-deps backend npm run db:migrate
docker compose run --rm --no-deps backend npm run seed
docker compose up -d --build backend
```

**รันบนเครื่อง (Node.js):**

```bash
npm ci
npm run db:migrate
npm run seed
npm run dev
```

- Backend API: `http://localhost:5000` (ตรวจสถานะที่ `/health`)
- pgAdmin 4 (ผ่าน Docker Compose): `http://localhost:5050`

### 2. ตั้งค่าและรัน Frontend

```bash
cd Frontend
npm ci
npm run dev
```

- Frontend Web App: `http://localhost:3000`

> [!NOTE]
> ค่าเริ่มต้นของ Frontend จะเชื่อมต่อไปยัง Backend ที่ `http://localhost:5000` หากเปลี่ยนพอร์ตหรือรันผ่าน Docker ให้กำหนด `BACKEND_URL` ใน `Frontend/.env.local` หรือ `Frontend/.env`

## เอกสารเพิ่มเติม

- [คู่มือ Backend](Backend/README.md) — การตั้งค่า `.env`, Migration, Seed, Docker Compose และรายการ API Endpoints
- [คู่มือ Auth API](Backend/AUTH.md) — ขั้นตอนเข้าสู่ระบบ สมัครสมาชิก และการใช้งาน Session Cookie
- [คู่มือ Frontend](Frontend/README.md) — การเชื่อมต่อ Backend, Docker Desktop / Docker Engine และโหมด Production
