# Versport Platform — Operations & DevOps Workspace

ศูนย์รวมเครื่องมือปฏิบัติการ CI/CD, Container Build, Kubernetes Deployment, Observability และ Runbook สำหรับ **Versport Platform**

## โครงสร้างโฟลเดอร์

```text
infra/ops/
├── ci/
│   └── docker-release.workflow.example.yml  # ตัวอย่าง GitHub Actions สำหรับ Build/Push GHCR + Validate K8s
├── monitoring/
│   ├── servicemonitor.yaml                  # Prometheus Operator ServiceMonitor (/metrics + METRICS_TOKEN)
│   ├── prometheus-alerts.yaml               # PrometheusRule แจ้งเตือน API Down / 5xx / Latency / CrashLoop / RAM
│   └── grafana-dashboard-notes.md           # SLO Targets และ Panel ที่แนะนำสำหรับ Grafana
├── scripts/
│   ├── build-images.sh                      # Build & Push Docker images (api, migrate, web, worker)
│   ├── k8s-validate.sh                      # ตรวจ Kustomize render (base + dev/staging/prod) + kubeconform
│   ├── k8s-deploy.sh                        # Deploy ขึ้น Kubernetes (ตรวจ Secret -> Migrate Job -> Apply -> Rollout)
│   └── db-backup.sh                         # pg_dump แบบ custom format พร้อม SHA-256 และ Retention pruning
└── runbooks/
    ├── deployment-checklist.md              # เช็กลิสต์ก่อน-ระหว่าง-หลัง Release และคำสั่ง Rollback
    └── incident-response.md                 # คู่มือแก้ไขเหตุฉุกเฉิน (/health 503, Redis OOM, Worker, Socket.IO, RLS)
```

## มาตรฐาน Image & Tagging

- Registry เริ่มต้น: `ghcr.io/versport`
- Images ทั้ง 4 ตัวจาก Monorepo:
  - `versport-api` (`apps/api/Dockerfile`, target `runner`)
  - `versport-migrate` (`apps/api/Dockerfile`, target `migrate`)
  - `versport-web` (`apps/web/Dockerfile`, target `runner`)
  - `versport-worker` (`apps/worker/Dockerfile`, target `runner`)
- แนะนำให้ Tag ด้วยทั้ง Git Short SHA (`sha-<7chars>`) และ Semver (`vX.Y.Z`) สำหรับ Production และหลีกเลี่ยงการใช้ `:latest` ใน `staging`/`prod`

## Flow การ Deploy มาตรฐาน (`dev` → `staging` → `prod`)

1. CI (`.github/workflows/ci.yml`) ตรวจ format, lint, typecheck, build, unit tests
2. ตรวจสอบ K8s manifests: `./infra/ops/scripts/k8s-validate.sh`
3. Build และ Push images: `PUSH=true TAG=v0.1.0 ./infra/ops/scripts/build-images.sh`
4. สำรองฐานข้อมูลก่อน Migrate (Production/Staging): `./infra/ops/scripts/db-backup.sh`
5. Deploy พร้อมรัน Prisma migration job: `./infra/ops/scripts/k8s-deploy.sh staging v0.1.0`
