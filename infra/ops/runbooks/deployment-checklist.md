# Deployment & Release Checklist

เช็กลิสต์สำหรับ Deploy **Versport Platform** ขึ้น Staging / Production

## 1. Pre-Flight Checks

- [ ] CI บน commit / tag ที่ต้องการปล่อยผ่านครบ (`pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test`)
- [ ] ตรวจสอบ K8s manifests: `./infra/ops/scripts/k8s-validate.sh`
- [ ] ยืนยัน Secret ใน Namespace ปลายทางมีครบแล้ว (`versport-secrets` และ `versport-db-migration-secrets`)
- [ ] ยืนยัน `DATABASE_URL` ใช้ Role `versport_app` (`NOBYPASSRLS`) และ `DATABASE_MIGRATION_URL` ใช้ `versport_owner` (`DEC-DB-001`)
- [ ] สำรองข้อมูล PostgreSQL ก่อนรัน Schema Migration:
  ```bash
  DATABASE_MIGRATION_URL="postgresql://..." ./infra/ops/scripts/db-backup.sh
  ```

## 2. Build & Deploy

- [ ] Build & Push images ด้วย Immutable Tag (หลีกเลี่ยง `:latest` ใน Production):
  ```bash
  PUSH=true TAG=v0.1.0 ./infra/ops/scripts/build-images.sh
  ```
- [ ] รัน Migration + Apply Overlay + Rollout Status Check:
  ```bash
  ./infra/ops/scripts/k8s-deploy.sh prod v0.1.0
  ```

## 3. Post-Deploy Verification (Smoke Test)

- [ ] ตรวจสอบสถานะ Pod & HPA:
  ```bash
  kubectl get pods,hpa,ingress -n versport-prod
  ```
- [ ] ตรวจ Readiness ของ API + PostgreSQL + Redis:
  ```bash
  curl -sf https://versport.example.com/health
  ```
- [ ] ตรวจหน้าเว็บหลักและ Auth (`/`, `/login`) โหลดได้ปกติ ไม่มี 5xx ใน Log:
  ```bash
  kubectl logs -n versport-prod deploy/versport-api --tail=100
  kubectl logs -n versport-prod deploy/versport-worker --tail=100
  ```
- [ ] ทดสอบ Socket.IO live score connection บน `/socket.io`

## 4. Rollback Procedure

หากพบปัญหาหลัง Rollout (Application bug ที่ไม่ติด Schema breaking change):

```bash
kubectl rollout undo deployment/versport-api -n versport-prod
kubectl rollout undo deployment/versport-web -n versport-prod
kubectl rollout undo deployment/versport-worker -n versport-prod
kubectl rollout status deployment/versport-api -n versport-prod
```

หากเกิดจาก Database migration ให้กู้คืนจากไฟล์ Backup ที่สร้างไว้ในขั้นตอนที่ 1 (`pg_restore`) แล้วค่อย Rollback image tag
