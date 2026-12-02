#!/usr/bin/env bash
set -euo pipefail

port="${1:-9333}"
profile="${XDG_CACHE_HOME:-$HOME/.cache}/my-christmas-tree/chrome-profile"
chrome="${CHROME:-/opt/google/chrome/chrome}"

mkdir -p "$profile"

exec "$chrome" \
  --user-data-dir="$profile" \
  --remote-debugging-port="$port" \
  --enable-unsafe-webgpu \
  --enable-features=Vulkan,VulkanFromANGLE,DefaultANGLEVulkan \
  --window-size=1600,900 \
  --window-position=3000,0 \
  --no-first-run \
  --no-default-browser-check \
  about:blank
