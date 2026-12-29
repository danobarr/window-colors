# Window Colors

Version 0.1.0 — initial release for Cinnamon 6.6 on X11.
The window menu and independent title bar colors have been verified on
Linux Mint Debian Edition 7 (LMDE 7). Does not modify Cinnamon, Muffin, or system theme files.
No standing process or root privileges are required. The existing
`xprop` command must be available (on Debian and Linux Mint, provided by
`x11-utils`).

## Install and test

Extract the ZIP file, then run these commands as your normal desktop user
from the directory containing the ZIP:

    unzip window-colors-0.1.0.zip
    cd window-colors-0.1.0
    bash install.sh

The installation script copies the extension into your user-level Cinnamon
extensions directory. It refuses to overwrite an existing installation.
If `xprop` is missing, install `x11-utils` using your distribution's
package manager before running the installer.

Open System Settings → Extensions and enable **Window Colors**. Right-click
the title bar of a normal, Cinnamon-decorated terminal window, open **Window
Color**, and choose a color (or Default). Test two windows, then change focus,
move/maximize/restore them, reset one, and disable the extension. All
extension-marked windows should return to their original appearance.

The extension writes only its own named GTK variants beneath
`$XDG_DATA_HOME/themes/<active GTK theme>/gtk-3.0/` (normally
`~/.local/share/themes/`), on first use. It imports the theme's existing CSS
and adds a small title-bar override. It refuses to overwrite conflicting
variant files. It resets colors on GTK theme changes; choose colors again
after switching themes.

Only X11 windows with Cinnamon-managed decorations are supported. An
application may override its theme property itself. The extension uses a
private Cinnamon menu method; future Cinnamon releases may require a change.
The calls to xprop are brief, synchronous local X11 operations, not background
jobs. The original property value is tracked for each living window in memory.
An unexpected Cinnamon crash can lose those values; choose Default to clear
an orphaned marker (restoring dark when encoded by the marker), or close the
window. No persistence of assignments across sessions is intended.

## Remove / recover

Disable Window Colors in System Settings → Extensions before removing it.

    rm -r -- "${XDG_DATA_HOME:-$HOME/.local/share}/cinnamon/extensions/window-colors@windowcolors"

The small generated theme variant files are inert when not selected. To remove
them, after disabling and resetting affected windows, inspect and delete only
files named `gtk-window-colors-*.css` in your user theme directories.
Do not delete the underlying theme.

For a disposable affected window after an unexpected Cinnamon failure, run
`xprop -remove _GTK_THEME_VARIANT` and click that window, or close the
window. For other windows, restore their original theme variant instead
if known.

## Source

`window-colors@windowcolors/extension.js`: extension behavior.
`metadata.json`: Cinnamon extension identification and compatibility.
`install.sh`: explicit user-level installation.


## Tests

The included headless tests use CJS and GTK 3, with mocked Cinnamon and
X11 interfaces. They verify menu construction, independent window
assignments, theme variant parsing, restoration logic, and installation
into a temporary directory:

    bash tests/test.sh

Run these only as a normal user. The headless tests are not a substitute
for testing on a supported Cinnamon desktop.

## License

Window Colors is released under the MIT License. See LICENSE.
