// Headless CJS test: real GIO/GLib and GTK CSS loading, mocked Cinnamon/X11.
const { Gio, GLib, Gtk } = imports.gi;
const ByteArray = imports.byteArray;
const calls = [];
const errors = [];
function assert(value, message) {
    if (!value) throw new Error(message);
}
const mockSettings = class {
    get_string() { return 'Mint-Y-Aqua'; }
    connect() { return 99; }
    disconnect() {}
};
class Item {
    constructor(label) { this.label = label; this.children = []; }
    addActor() {}
    connect(signal, fn) { this.activate = fn; }
    addMenuItem(item, pos) {
        if (pos === undefined) this.children.push(item);
        else this.children.splice(pos, 0, item);
    }
    _getMenuItems() { return this.children; }
}
class SubMenu extends Item {
    constructor(label) { super(label); this.menu = new Item('submenu'); }
}
class Menu extends Item {
    _buildMenu() {
        this.addMenuItem(new Item('Minimize'));
        this.addMenuItem(new Item('separator'));
        this.addMenuItem(new Item('Close'));
    }
}
const mockGio = {
    File: Gio.File,
    FileCreateFlags: Gio.FileCreateFlags,
    SubprocessFlags: Gio.SubprocessFlags,
    Settings: mockSettings,
    Subprocess: {
        new(args) {
            calls.push(args);
            return {
                communicate_utf8() { return [true, null, '']; },
                get_successful() { return true; },
            };
        }
    },
};
const mockImports = {
    gi: {
        Gio: mockGio, GLib,
        Gtk: {Settings: {get_default() { return null; }}},
        Meta: {
            is_wayland_compositor() { return false; },
            WindowClientType: {X11: 1},
            WindowType: {NORMAL: 1, DIALOG: 2, MODAL_DIALOG: 3},
        },
        St: {Bin: class {}},
    },
    byteArray: ByteArray,
    ui: {
        main: {notifyError(_title, message) { errors.push(message); }},
        popupMenu: {PopupMenuItem: Item, PopupSubMenuMenuItem: SubMenu},
        windowMenu: {WindowMenu: Menu},
    },
};
const [ok, contents] = GLib.file_get_contents(ARGV[0]);
assert(ok, 'Cannot read extension source');
const extension = new Function('imports', 'logError',
    ByteArray.toString(contents) + '\nreturn {enable, disable, choose, createVariant, COLORS, marked};'
)(mockImports, error => errors.push(String(error)));

function window(xid, initial) {
    return {
        decorated: true, get_client_type: () => 1,
        is_client_decorated: () => false, get_xwindow: () => xid,
        is_override_redirect: () => false, get_window_type: () => 1,
        get_gtk_theme_variant: () => initial,
        connect(_name, cb) { this.closed = cb; return 1; },
        disconnect() {},
    };
}

const one = window(101, null);
const two = window(102, 'dark');
const originalBuild = Menu.prototype._buildMenu;
extension.enable();
const menu = new Menu('window');
menu._buildMenu(one);
const submenu = menu.children.find(item => item.label === 'Window Color');
assert(submenu && submenu.menu.children.length === 8, 'Menu palette missing');
assert(menu.children[1] === submenu, 'Menu insertion incorrect');
submenu.menu.children[1].activate();
extension.choose(two, extension.COLORS[4]);
assert(extension.marked.size === 2, 'Independent windows not tracked');
assert(calls[0].includes('0x65') && calls[0].at(-1) === 'window-colors-default-red', 'Red XID/variant wrong');
assert(calls[1].includes('0x66') && calls[1].at(-1) === 'window-colors-dark-blue', 'Blue XID/variant wrong');
for (const [variant, expected] of [['window-colors-default-red', 'rgb(185,64,64)'], ['window-colors-dark-blue', 'rgb(36,91,150)']]) {
    const css = Gtk.CssProvider.get_named('Mint-Y-Aqua', variant).to_string();
    assert(css.includes(expected), 'GTK did not load named variant: ' + variant);
}
extension.choose(one, extension.COLORS[2]);
assert(extension.marked.size === 2, 'Changing color created extra record');
extension.choose(one, null);
assert(calls.at(-1).includes('-remove') && calls.at(-1).includes('0x65'), 'Default property restoration failed');
extension.disable();
assert(calls.at(-1).includes('0x66') && calls.at(-1).at(-1) === 'dark', 'Original dark variant not restored');
assert(extension.marked.size === 0, 'Disable did not clean up state');
assert(Menu.prototype._buildMenu === originalBuild, 'Disable did not restore method');
assert(errors.length === 0, 'Unexpected errors: ' + errors.join('; '));
print('PASS: menu injection, seven colors, independent XIDs, actual GTK CSS variants, reset, disable restoration');
