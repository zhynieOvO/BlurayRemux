#!/usr/bin/env bash
set -euo pipefail

IMAGE_TAG="${IMAGE_TAG:-mkv-remux-web:local}"
APP_DATA_HOST_DIR="${APP_DATA_HOST_DIR:-$PWD/.data}"
CONFIG_HOST_DIR="${CONFIG_HOST_DIR:-$PWD/.config}"
BD_INPUT_HOST_DIR="${BD_INPUT_HOST_DIR:-$PWD/bd_input}"
REMUX_OUTPUT_HOST_DIR="${REMUX_OUTPUT_HOST_DIR:-$PWD/remux_output}"

mkdir -p "${APP_DATA_HOST_DIR}" "${CONFIG_HOST_DIR}" "${REMUX_OUTPUT_HOST_DIR}"

DOCKER_ENV_ARGS=(-e "DISABLE_AUTH=${DISABLE_AUTH:-true}")
if [[ -n "${MAKEMKV_PAID_KEY:-}" ]]; then
  DOCKER_ENV_ARGS+=(-e "MAKEMKV_PAID_KEY=${MAKEMKV_PAID_KEY}")
fi

docker run --rm -it \
  -p 8080:8080 \
  "${DOCKER_ENV_ARGS[@]}" \
  -v "${APP_DATA_HOST_DIR}:/app/data" \
  -v "${CONFIG_HOST_DIR}:/config" \
  -v "${BD_INPUT_HOST_DIR}:/bd_input:ro" \
  -v "${REMUX_OUTPUT_HOST_DIR}:/remux" \
  "${IMAGE_TAG}"
