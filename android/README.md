# ปฏิทินคู่บ้าน

พัฒนาต่อจาก [Thai Calendar (ปฏิทินไทย)](https://github.com/somboonsrs/thai-calendar) โดย suksmile (commit `1775fff`, v1.1.0, Apache-2.0)
ไม่ใช่รุ่นทางการของผู้พัฒนาต้นฉบับ ข้อความด้านล่างเป็น README เดิมของต้นทาง

---

# ปฏิทินไทย (Thai Calendar)

แอป Android ปฏิทินไทยแบบตั้งโต๊ะสำหรับแท็บเล็ต เขียนด้วยลายมือ (ปากกาหรือนิ้ว) ลงช่องวันได้โดยตรง
ออกแบบให้วางไว้กลางบ้าน ผู้สูงอายุใช้ได้ และคนในบ้านใช้ร่วมกัน

- หน้าเดือนแบบปฏิทินตั้งโต๊ะ: วันที่ไทย ข้างขึ้น-ข้างแรม วันพระ วันหยุดราชการ/ธนาคาร และปฏิทินจีน (เปิด-ปิดได้)
- เขียนลายมือลงช่องวันได้ทันที ปากกา 3 สี ยางลบ ย้อนกลับ/ทำซ้ำ และหน้าขยายช่องวัน
- ทำงาน offline ทั้งหมด ไม่ใช้ Google Play Services (ใช้ได้กับ Kindle Fire และ Huawei)
- โหมดตั้งเป็นหน้าหลัก (launcher) พร้อม PIN สำหรับเข้าการตั้งค่า, สำรองและกู้คืนลายมือ
- Android 9 (API 28) ขึ้นไป · Kotlin + Jetpack Compose

## ดาวน์โหลด APK

ดาวน์โหลดไฟล์ติดตั้งได้ที่ repo [`somboonsrs/thai-calendar-apk`](https://github.com/somboonsrs/thai-calendar-apk)
(ต้องอนุญาต "ติดตั้งจากแหล่งที่ไม่รู้จัก" ในเครื่อง)

## Build เอง

ต้องมี JDK 17 ขึ้นไปและ Android SDK (ตั้ง `ANDROID_HOME` หรือ `sdk.dir` ใน `local.properties`)

```sh
./gradlew :app:assemblePublicDebug   # ได้ app/build/outputs/dist/thaicalendar-public-<version>.apk
./gradlew test                       # unit tests ทุกโมดูล
```

บน Windows ใช้ `gradlew.bat` แทน `./gradlew`

## การมีส่วนร่วม

- **รับ issue:** แจ้งปัญหาหรือเสนอความเห็นได้ที่แท็บ Issues
- **ไม่รับ Pull Request:** repo นี้เป็นสำเนาโค้ดที่เผยแพร่ทีละเวอร์ชัน (1 commit ต่อ 1 เวอร์ชัน) การพัฒนาทำที่อื่น
  ถ้ามีข้อเสนอแก้โค้ด กรุณาเปิด issue อธิบายแทน แล้วการแก้จะออกมาในเวอร์ชันถัดไป — PR ที่เปิดมาจะถูกปิดโดยไม่ merge

## การนำไปพัฒนาต่อและการให้เครดิต

คุณสามารถนำโค้ดไปศึกษา ปรับแต่ง หรือพัฒนาต่อได้ตามเงื่อนไขของ [Apache License 2.0](LICENSE)

- ต้องเก็บไฟล์ `LICENSE` และ `NOTICE` ไว้ตามข้อกำหนดของใบอนุญาต และระบุหากมีการแก้ไขโค้ด
- หากนำโปรเจกต์ไปเผยแพร่หรือพัฒนาต่อ ขอความกรุณาใส่เครดิตและลิงก์กลับมายังโปรเจกต์ต้นฉบับด้วยครับ:
  > พัฒนาต่อจาก [Thai Calendar (ปฏิทินไทย)](https://github.com/somboonsrs/thai-calendar) โดย suksmile

## ใบอนุญาต

โค้ดของโปรเจกต์นี้ใช้ใบอนุญาต [Apache License 2.0](LICENSE)
ส่วนประกอบและข้อมูลจากภายนอก (ฟอนต์ ไลบรารี ข้อมูลปฏิทิน) ใช้ใบอนุญาตของเจ้าของแต่ละราย ดู [`NOTICE`](NOTICE)

---

## English

**Thai Calendar** is an offline Android desk-calendar app for tablets. It shows the Thai solar and lunar
calendar (waxing/waning days, Buddhist holy days, Thai public and bank holidays, and an optional Chinese
lunar calendar), and lets the household write directly on each day in handwriting. It targets Android 9
(API 28)+, uses Kotlin and Jetpack Compose, and does not depend on Google Play Services.
Build with `./gradlew :app:assemblePublicDebug`; prebuilt APKs are published in
[`somboonsrs/thai-calendar-apk`](https://github.com/somboonsrs/thai-calendar-apk).
This repository is a per-version source snapshot: **issues are welcome, but pull requests are not accepted**
(please describe proposed changes in an issue instead). Licensed under the Apache License 2.0; third-party
components keep their own licenses as listed in `NOTICE`.

If you fork, adapt, or build upon this project, please keep the `LICENSE` and `NOTICE` files (and note
any changes made) as required by the Apache License 2.0. Credit and a link back to the original
repository are warmly appreciated:

> Based on [Thai Calendar](https://github.com/somboonsrs/thai-calendar) by suksmile.
