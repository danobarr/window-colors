#!/bin/bash
# Install as the logged-in user, while Window Colors is disabled.
set -euo pipefail
if [ "$(id -u)" -eq 0 ]; then
    echo "Run as your desktop user, not root." >&2
    exit 1
fi
src="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
uuid=window-colors@windowcolors
dest="${XDG_DATA_HOME:-$HOME/.local/share}/cinnamon/extensions/$uuid"
if ! command -v xprop >/dev/null; then
    echo "Install x11-utils first." >&2
    exit 1
fi
if [ -e "$dest" ]; then
    echo "$dest already exists. Disable Window Colors first, then remove that directory before reinstalling." >&2
    exit 1
fi
mkdir -p -- "$(dirname -- "$dest")"
cp -a -- "$src/$uuid" "$dest"
printf 'Installed: %s\nEnable Window Colors in System Settings > Extensions.\n' "$dest"
