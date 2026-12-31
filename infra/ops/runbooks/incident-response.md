# Incident Response Runbook

คู่มือรับมือเหตุฉุกเฉินเบื้องต้นสำหรับทีม DevOps / On-Call ของ **Versport Platform**

---

## 1. `/health` คืนค่า HTTP `503` (Degraded)

`GET /health` ตรวจสอบ PostgreSQL และ Redis ผ่าน `@nestjs/terminus`

1. ดูรายละเอียด JSON จาก endpoint หรือ pod logs:
   ```bash
   kubectl logs -n versport-prod deploy/versport-api --tail=200
   ```
2. ตรวจสอบ Connectivity ไปยัง PostgreSQL / Redis (DNS, NetworkPolicy, Credentials, Max Connections)
3. หาก Redis ขึ้น error `OOM command not allowed when used memory > 'maxmemory'` -> ดูข้อ 2

---

## 2. Redis Memory เต็ม (`noeviction` Policy)

ระบบตั้ง `maxmemory-policy noeviction` เพื่อไม่ให้ BullMQ jobs และ Session/Throttle keys ถูกลบโดยไม่ตั้งใจ

1. ตรวจ memory และ key breakdown:
   ```bash
   redis-cli -u "$REDIS_URL" info memory
   redis-cli -u "$REDIS_URL" --bigkeys
   ```
2. ตรวจ BullMQ failed/completed queues (`notifications`, `certificates`, `media`, `exports`, `emails`) ว่ามี Job ค้างสะสมหรือไม่
3. ขยาย `maxmemory` หรือตรวจสอบ Worker ว่ายังประมวลผลคิวอยู่

---

## 3. Worker คิวค้างหรือ Cron ไม่ทำงาน (`versport-worker`)

1. ตรวจสถานะ Pod และ Logs:
   ```bash
   kubectl get pods -n versport-prod -l app.kubernetes.io/name=versport-worker
   kubectl logs -n versport-prod deploy/versport-worker --tail=200
   ```
2. ตรวจสอบว่า `versport-worker` มีเพียง `1` replica (ไม่ควรเพิ่ม replica เกิน 1 โดยไม่มี distributed lock สำหรับ `@nestjs/schedule`)
3. ตรวจ Outbox / BullMQ backlog และ memory usage (PDF generation / Sharp image compression ใช้ memory สูงสุดช่วง peak)

---

## 4. Socket.IO Reconnect Storm / Latency สูง

1. ตรวจ Ingress annotations (`proxy-read-timeout`, `proxy-send-timeout`, `affinity: cookie`)
2. ตรวจว่า Redis Pub/Sub ทำงานปกติระหว่างหลาย `versport-api` replicas (`@socket.io/redis-adapter`)
3. ตรวจ HPA ของ `versport-api`:
   ```bash
   kubectl get hpa -n versport-prod
   kubectl top pods -n versport-prod
   ```

---

## 5. สงสัยปัญหา PostgreSQL RLS (`DEC-DB-001`)

1. ยืนยันว่า `DATABASE_URL` ใน `versport-secrets` ใช้ User `versport_app` (`rolsuper = false`, `rolbypassrls = false`) ไม่ใช่ `versport_owner`
2. ตรวจสอบใน PostgreSQL:
   ```sql
   SELECT rolname, rolsuper, rolbypassrls FROM pg_roles WHERE rolname IN ('versport_app', 'versport_owner');
   ```
3. ห้ามนำ `versport-db-migration-secrets` ไป Mount ใน `versport-api` หรือ `versport-worker`
