#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
cd "$ROOT_DIR"

REGISTRY="${REGISTRY:-ghcr.io/versport}"
DEFAULT_TAG="$(git rev-parse --short HEAD 2>/dev/null || echo 'local')"
TAG="${TAG:-$DEFAULT_TAG}"
PUSH="${PUSH:-false}"
PLATFORM="${PLATFORM:-}"

NEXT_PUBLIC_VERSPORT_TRANSPORT="${NEXT_PUBLIC_VERSPORT_TRANSPORT:-real}"
NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-/api/v1}"
NEXT_PUBLIC_WS_URL="${NEXT_PUBLIC_WS_URL:-https://versport.example.com}"

build_image() {
  local name="$1"
  local dockerfile="$2"
  local target="$3"
  shift 3

  local image_ref="${REGISTRY}/${name}:${TAG}"
  local cmd=(docker build -f "$dockerfile" --target "$target" -t "$image_ref")
  if [[ -n "$PLATFORM" ]]; then
    cmd+=(--platform "$PLATFORM")
  fi
  cmd+=("$@" .)

  echo "==> Building ${image_ref} (${dockerfile}, target=${target})"
  "${cmd[@]}"

  if [[ "$PUSH" == "true" ]]; then
    echo "==> Pushing ${image_ref}"
    docker push "$image_ref"
  fi
}

build_image "versport-api" "apps/api/Dockerfile" "runner"
build_image "versport-migrate" "apps/api/Dockerfile" "migrate"
build_image "versport-worker" "apps/worker/Dockerfile" "runner"
build_image "versport-web" "apps/web/Dockerfile" "runner" \
  --build-arg "NEXT_PUBLIC_VERSPORT_TRANSPORT=${NEXT_PUBLIC_VERSPORT_TRANSPORT}" \
  --build-arg "NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}" \
  --build-arg "NEXT_PUBLIC_WS_URL=${NEXT_PUBLIC_WS_URL}"

echo "Done. Built images with tag: ${TAG} (PUSH=${PUSH})"
