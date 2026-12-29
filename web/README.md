# เว็บแอปปฏิทินคู่บ้าน

ใช้งานจริง: https://khubaan-calendar.web.app (Firebase project `khubaan-calendar`, Firestore ที่ asia-southeast1)

| คำสั่ง (รันใน `web/`) | ทำอะไร |
|---|---|
| `npm install` | ครั้งแรก |
| `npm test` | เทสต์ปฏิทิน การรวมข้อมูล และการซิงก์จำลองสองเครื่อง |
| `npm run test:rules` | เทสต์กฎความปลอดภัยใน emulator (ต้องมี Java) |
| `npm run emulators` แล้ว `npm run dev` | ลองในเครื่องที่ http://localhost:5055 ไม่แตะข้อมูลจริง |
| `npm run deploy` | build, เทสต์ แล้วขึ้นเว็บจริงผ่าน Firebase CLI |
| (ใน Firebase console › Hosting › Release history) | ย้อนเว็บกลับรุ่นก่อน CLI ไม่มีคำสั่งนี้ |

## โครง
- `public/app.js` หน้าจอ, `store.js` รูปแบบข้อมูลและการรวมสามทาง, `db.js` IndexedDB
- `src/engine.mjs` ตัวซิงก์ (ไม่ผูก Firebase), `src/sync.mjs` ต่อ Auth + Firestore, `src/sw.js` ออฟไลน์
- ตรรกะปฏิทินมีที่เดียวคือ `../prototype/core.js` ตัว build คัดลอกมาให้ ห้ามแก้ `public/core.js`

## แก้วันหยุด
แก้ `../prototype/holidays.js` (วิธีอยู่หัวไฟล์) แล้วรัน `npm run deploy` เครื่องที่เปิดเว็บอยู่จะขึ้นปุ่ม "อัปเดต" เอง

## ข้อมูล
- ไม่ล็อกอิน: อยู่ใน IndexedDB ของเครื่อง ล็อกอิน: `users/{uid}/data/{key}` เจ้าของเท่านั้นที่เข้าได้
- ขนาดตัวอักษร โหมดง่าย เสียง และแบบการเปลี่ยนเดือน เป็นค่าเฉพาะเครื่อง ไม่ซิงก์
- แก้ชนกัน: ลายมือและสติกเกอร์รวมกัน โน้ตรวมทีละช่อง ลบชนกับแก้จะเก็บฉบับที่แก้
- Google sign-in เปิดไว้แล้วในโปรเจกต์ จึงไม่อยู่ใน `firebase.json` ถ้าตั้งโปรเจกต์ใหม่ให้รัน `firebase init auth` (อย่า commit อีเมลติดต่อ)
