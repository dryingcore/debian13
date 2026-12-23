/** Fake systemd output shown when Esc is pressed on the Plymouth splash (system logs stay in English). */
export function bootLogLines(hostname: string): readonly string[] {
  return [
    'Welcome to Debian GNU/Linux 13 (trixie)!',
    `[  OK  ] Set hostname to <${hostname}>.`,
    '[  OK  ] Created slice system-getty.slice - Slice /system/getty.',
    '[  OK  ] Reached target local-fs.target - Local File Systems.',
    '[  OK  ] Started systemd-journald.service - Journal Service.',
    '[  OK  ] Started systemd-udevd.service - Rule-based Manager for Device Events and Files.',
    '[  OK  ] Mounted home.mount - /home.',
    '[  OK  ] Started dbus.service - D-Bus System Message Bus.',
    '[  OK  ] Started NetworkManager.service - Network Manager.',
    '[  OK  ] Reached target network.target - Network.',
    '[  OK  ] Started bluetooth.service - Bluetooth service.',
    '[  OK  ] Started pipewire.service - PipeWire Multimedia Service.',
    '[  OK  ] Started gdm.service - GNOME Display Manager.',
    '[  OK  ] Reached target multi-user.target - Multi-User System.',
    '[  OK  ] Reached target graphical.target - Graphical Interface.',
  ];
}
