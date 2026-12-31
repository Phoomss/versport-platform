#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
cd "$ROOT_DIR"

usage() {
  cat <<'EOF'
Usage: ./infra/ops/scripts/k8s-deploy.sh <dev|staging|prod> [image-tag] [--skip-migrate]

Examples:
  ./infra/ops/scripts/k8s-deploy.sh dev
  ./infra/ops/scripts/k8s-deploy.sh staging sha-1a2b3c4
  ./infra/ops/scripts/k8s-deploy.sh prod v0.1.0 --skip-migrate
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

ENV_NAME="$1"
shift

IMAGE_TAG=""
SKIP_MIGRATE="false"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-migrate)
      SKIP_MIGRATE="true"
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      if [[ -z "$IMAGE_TAG" ]]; then
        IMAGE_TAG="$1"
      else
        echo "ERROR: Unexpected argument: $1" >&2
        usage
        exit 1
      fi
      ;;
  esac
  shift
done

case "$ENV_NAME" in
  dev)
    NAMESPACE="versport-dev"
    ;;
  staging)
    NAMESPACE="versport-staging"
    ;;
  prod)
    NAMESPACE="versport-prod"
    ;;
  *)
    echo "ERROR: Invalid environment '${ENV_NAME}'. Expected dev, staging, or prod." >&2
    exit 1
    ;;
esac

OVERLAY_DIR="infra/k8s/overlays/${ENV_NAME}"
REGISTRY="${REGISTRY:-ghcr.io/versport}"

echo "==> Validating Kubernetes manifests"
./infra/ops/scripts/k8s-validate.sh >/dev/null

echo "==> Checking required Secrets in namespace '${NAMESPACE}'"
REQUIRED_SECRETS=("versport-secrets" "versport-db-migration-secrets")
if [[ "$ENV_NAME" == "dev" ]]; then
  REQUIRED_SECRETS+=("versport-postgres-secrets" "versport-redis-secrets")
fi

for secret_name in "${REQUIRED_SECRETS[@]}"; do
  if ! kubectl get secret "$secret_name" -n "$NAMESPACE" >/dev/null 2>&1; then
    echo "ERROR: Secret '${secret_name}' not found in namespace '${NAMESPACE}'." >&2
    echo "See infra/k8s/README.md and infra/k8s/base/secret.template.yaml." >&2
    exit 1
  fi
done

if [[ "$SKIP_MIGRATE" != "true" ]]; then
  echo "==> Creating Prisma migration Job in '${NAMESPACE}'"
  if [[ -n "$IMAGE_TAG" ]]; then
    JOB_NAME="$(
      sed "s|ghcr.io/versport/versport-migrate:latest|${REGISTRY}/versport-migrate:${IMAGE_TAG}|g" \
        infra/k8s/jobs/db-migrate.yaml | kubectl create -n "$NAMESPACE" -f - -o name
    )"
  else
    JOB_NAME="$(kubectl create -n "$NAMESPACE" -f infra/k8s/jobs/db-migrate.yaml -o name)"
  fi
  echo "==> Waiting for ${JOB_NAME} to complete"
  kubectl wait --for=condition=complete --timeout=300s -n "$NAMESPACE" "$JOB_NAME"
fi

echo "==> Applying overlay ${OVERLAY_DIR}"
kubectl apply -k "$OVERLAY_DIR"

if [[ -n "$IMAGE_TAG" ]]; then
  echo "==> Updating workload image tags to ${IMAGE_TAG}"
  kubectl set image -n "$NAMESPACE" deployment/versport-api "api=${REGISTRY}/versport-api:${IMAGE_TAG}"
  kubectl set image -n "$NAMESPACE" deployment/versport-web "web=${REGISTRY}/versport-web:${IMAGE_TAG}"
  kubectl set image -n "$NAMESPACE" deployment/versport-worker "worker=${REGISTRY}/versport-worker:${IMAGE_TAG}"
fi

echo "==> Waiting for rollouts in '${NAMESPACE}'"
kubectl rollout status -n "$NAMESPACE" deployment/versport-api --timeout=180s
kubectl rollout status -n "$NAMESPACE" deployment/versport-web --timeout=180s
kubectl rollout status -n "$NAMESPACE" deployment/versport-worker --timeout=180s

echo "Deployment to '${NAMESPACE}' completed successfully."
