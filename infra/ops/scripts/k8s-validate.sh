#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
cd "$ROOT_DIR"

if ! command -v kubectl >/dev/null 2>&1; then
  echo "ERROR: kubectl is required to render Kustomize manifests." >&2
  exit 1
fi

TARGETS=(
  "infra/k8s/base"
  "infra/k8s/overlays/dev"
  "infra/k8s/overlays/staging"
  "infra/k8s/overlays/prod"
)

for target in "${TARGETS[@]}"; do
  echo "==> Rendering ${target}"
  rendered="$(kubectl kustomize "$target")"
  if [[ -z "$rendered" ]]; then
    echo "ERROR: Empty kustomize output for ${target}" >&2
    exit 1
  fi
  if printf '%s\n' "$rendered" | grep -q "CHANGE_ME_"; then
    echo "ERROR: Placeholder secret detected in rendered output for ${target}" >&2
    exit 1
  fi
  if command -v kubeconform >/dev/null 2>&1; then
    echo "==> Schema-checking ${target} with kubeconform"
    printf '%s\n' "$rendered" | kubeconform -strict -ignore-missing-schemas -summary
  fi
done

echo "==> Checking standalone job & monitoring YAML files"
for yaml_file in infra/k8s/jobs/db-migrate.yaml infra/ops/monitoring/*.yaml; do
  if [[ ! -s "$yaml_file" ]]; then
    echo "ERROR: Missing or empty YAML file: ${yaml_file}" >&2
    exit 1
  fi
  if command -v kubeconform >/dev/null 2>&1; then
    kubeconform -strict -ignore-missing-schemas -summary "$yaml_file"
  fi
done

echo "All Kubernetes manifests validated successfully."
