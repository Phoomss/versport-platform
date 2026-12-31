# Versport Grafana Dashboard & SLO Notes (`NFR-08`, `NFR-11`)

## Target SLOs

- **Availability (`GET /health`):** >= 99.9% during active competition windows
- **API Latency (p95):** < 300ms for read endpoints, < 1000ms overall
- **Live Score Propagation (Socket.IO):** <= 1s end-to-end
- **Error Budget (HTTP 5xx):** < 1% (alert at > 2% for 5m)

## Recommended Dashboard Panels

1. **API Traffic & Reliability (`/metrics`)**
   - Request Rate (RPS) grouped by route & status class (`2xx`, `4xx`, `5xx`)
   - p50 / p95 / p99 HTTP latency (`http_request_duration_seconds_bucket`)
   - Node.js Event Loop Lag & Heap Used vs `--max-old-space-size`
2. **Backing Services Readiness (`GET /health`)**
   - PostgreSQL health status & connection count (`pg_stat_activity` vs `max_connections`)
   - Redis 7 memory used vs `maxmemory` (สำคัญมาก เพราะตั้ง `--maxmemory-policy noeviction` เพื่อป้องกัน BullMQ job หาย)
3. **Worker & BullMQ (`apps/worker`)**
   - Active / Waiting / Failed job counts across queues:
     - `notifications`, `certificates`, `media`, `exports`, `emails`
   - Worker Pod CPU / Memory working set (ตรวจดู spike ระหว่างสร้าง E-Certificate PDF / Sharp WebP)
4. **Socket.IO & Edge Ingress**
   - Active WebSocket connections on `/socket.io`
   - Ingress 4xx/5xx & upstream response time
