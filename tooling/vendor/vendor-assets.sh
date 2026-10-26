#!/bin/sh
# Copies third-party icons, wallpapers and logos listed in assets.manifest from pinned
# upstream tags into packages/ui/assets. Runs inside a throwaway container so the host
# only needs Docker. Usage: make vendor-assets  (or: sh tooling/vendor/vendor-assets.sh)
set -eu

IMAGE="alpine:3.22"

if [ "${VENDOR_IN_CONTAINER:-}" != "1" ]; then
  # Host networking by default: some Docker setups have no internet on the bridge network.
  exec docker run --rm --network "${DOCKER_NETWORK:-host}" \
    -e VENDOR_IN_CONTAINER=1 \
    -e HOST_OWNER="$(id -u):$(id -g)" \
    -v "$(pwd)":/w -w /w \
    "$IMAGE" sh -c 'apk add --no-cache git >/dev/null && sh tooling/vendor/vendor-assets.sh'
fi

source_url() {
  case "$1" in
    papirus) echo "https://github.com/PapirusDevelopmentTeam/papirus-icon-theme.git 20260801" ;;
    adwaita) echo "https://gitlab.gnome.org/GNOME/adwaita-icon-theme.git 51.0" ;;
    desktop-base) echo "https://salsa.debian.org/debian-desktop-team/desktop-base.git 13.0.3" ;;
    *) echo "unknown source: $1" >&2; exit 1 ;;
  esac
}

MANIFEST=tooling/vendor/assets.manifest
DEST=packages/ui/assets
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

for source in $(grep -v '^#' "$MANIFEST" | awk 'NF {print $1}' | sort -u); do
  set -- $(source_url "$source")
  url=$1
  tag=$2
  echo "==> $source ($tag)"
  git clone --quiet --depth 1 --filter=blob:none --sparse --branch "$tag" "$url" "$WORK/$source"
  # Whole directories are checked out so relative symlinks (common in Papirus) resolve.
  dirs=$(grep "^$source " "$MANIFEST" | awk '{print $2}' | xargs -n1 dirname | sort -u)
  git -C "$WORK/$source" sparse-checkout set --no-cone $(for d in $dirs; do printf '/%s/ ' "$d"; done)
done

grep -v '^#' "$MANIFEST" | awk 'NF' | while read -r source upstream destination; do
  src="$WORK/$source/$upstream"
  if [ ! -e "$src" ]; then
    echo "missing upstream file: $source $upstream" >&2
    exit 1
  fi
  mkdir -p "$DEST/$(dirname "$destination")"
  cp -L "$src" "$DEST/$destination"
done

chown -R "${HOST_OWNER:-0:0}" "$DEST"
echo "Vendored $(grep -v '^#' "$MANIFEST" | awk 'NF' | wc -l) files into $DEST"
