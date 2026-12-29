#!/bin/bash
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
# A minimal test theme avoids GTK icon/screen initialization on a headless host.
mkdir -p "$tmp/system/themes/Mint-Y-Aqua/gtk-3.0" "$tmp/user"
printf 'headerbar { background-color: #dddddd; }\n' > "$tmp/system/themes/Mint-Y-Aqua/gtk-3.0/gtk.css"
printf 'headerbar { background-color: #222222; }\n' > "$tmp/system/themes/Mint-Y-Aqua/gtk-3.0/gtk-dark.css"
env -u DISPLAY -u WAYLAND_DISPLAY XDG_DATA_HOME="$tmp/user" XDG_DATA_DIRS="$tmp/system" cjs "$root/tests/test.js" "$root/window-colors@windowcolors/extension.js"
bash -n "$root/install.sh"
python3 -m json.tool "$root/window-colors@windowcolors/metadata.json" >/dev/null
XDG_DATA_HOME="$tmp/install" bash "$root/install.sh"
test -f "$tmp/install/cinnamon/extensions/window-colors@windowcolors/extension.js"
if XDG_DATA_HOME="$tmp/install" bash "$root/install.sh" >/dev/null 2>&1; then
    echo "FAIL: installer overwrote an existing extension" >&2
    exit 1
fi
echo 'PASS: installer and overwrite protection'
