# Versport Platform — Kubernetes Manifests (Kustomize)

โครงสร้าง Manifest สำหรับ Deploy **Versport Platform** (`api`, `web`, `worker`, `db-migrate`) ด้วย `kubectl apply -k` (Kustomize v5) โดยอ้างอิงสเปกจาก `apps/*/Dockerfile` และข้อกำหนด `DEC-DB-001` / `NFR-03` / `NFR-08` / `NFR-11`

## โครงสร้างโฟลเดอร์

```text
infra/k8s/
├── base/                           # Base manifests (Deployment, Service, HPA, PDB, Ingress, NetworkPolicy)
│   └── secret.template.yaml        # ตัวอย่าง Secret (ไม่ได้ใส่ใน kustomization.yaml)
├── components/
│   └── in-cluster-data/            # PostgreSQL 16 + Redis 7 ในคลัสเตอร์ (ใช้เฉพาะ dev overlay)
├── jobs/
│   └── db-migrate.yaml             # Job รัน `prisma migrate deploy` (generateName, ไม่ซ้ำชื่อ)
└── overlays/
    ├── dev/                        # namespace: versport-dev (1 replica, รวม in-cluster Postgres/Redis)
    ├── staging/                    # namespace: versport-staging (2 replicas, TLS letsencrypt-staging)
    └── prod/                       # namespace: versport-prod (HPA 2-10, topologySpread, TLS letsencrypt-prod)
```

## ข้อกำหนดสำคัญก่อน Deploy

1. **แยก Secret สำหรับ PostgreSQL RLS (`DEC-DB-001`):**
   - `versport-secrets` (`DATABASE_URL`) ต้องใช้ Role `versport_app` (`NOSUPERUSER NOBYPASSRLS`) เพื่อให้ PostgreSQL RLS บังคับใช้จริง
   - `versport-db-migration-secrets` (`DATABASE_MIGRATION_URL`) ใช้ Role `versport_owner` และถูก Mount เฉพาะใน `jobs/db-migrate.yaml` เท่านั้น
   - ห้ามเพิ่ม `secret.template.yaml` เข้า `base/kustomization.yaml` และห้าม Commit ไฟล์ `secret.local.yaml`
2. **Worker (`versport-worker`) ต้องคง `replicas: 1`:**
   - Worker รัน `@nestjs/schedule` Cron (`OutboxPoller`, `MatchReminder`, `NewsPublisher`, `IdempotencyCleanup`, `PdpaAnonymizer`) ใน Process เดียวกัน หากเพิ่ม Replica เกิน 1 โดยยังไม่มี Distributed Lock จะทำให้ Cron ทำงานซ้ำ
3. **เส้นทาง `/metrics`:**
   - เปิดเฉพาะภายใน Cluster สำหรับ Prometheus Scrape (ต้องส่ง `METRICS_TOKEN`) และ**ไม่**ถูก Route ผ่าน Public Ingress

## ตัวอย่างการใช้งาน

```bash
# 1. ตรวจสอบ Manifest ที่ Render แล้ว
kubectl kustomize infra/k8s/overlays/dev
kubectl kustomize infra/k8s/overlays/staging
kubectl kustomize infra/k8s/overlays/prod

# 2. สร้าง Namespace และ Secrets ในคลัสเตอร์ (ตัวอย่างสำหรับ dev)
kubectl create namespace versport-dev --dry-run=client -o yaml | kubectl apply -f -
cp infra/k8s/base/secret.template.yaml infra/k8s/overlays/dev/secret.local.yaml
# แก้ไขค่า CHANGE_ME_* ใน secret.local.yaml แล้ว apply
kubectl apply -n versport-dev -f infra/k8s/overlays/dev/secret.local.yaml

# สำหรับ dev overlay ที่ใช้ in-cluster-data ให้สร้าง secret ของ Postgres/Redis ด้วย:
kubectl create secret generic versport-postgres-secrets -n versport-dev \
  --from-literal=POSTGRES_USER=versport_owner \
  --from-literal=POSTGRES_PASSWORD='<owner-password>' \
  --from-literal=POSTGRES_DB=versport
kubectl create secret generic versport-redis-secrets -n versport-dev \
  --from-literal=REDIS_PASSWORD='<redis-password>'

# 3. รัน Migration Job และ Deploy (หรือใช้สคริปต์ infra/ops/scripts/k8s-deploy.sh)
kubectl create -n versport-dev -f infra/k8s/jobs/db-migrate.yaml
kubectl apply -k infra/k8s/overlays/dev
```
