# Project Maneger — Build Plan

**Stack:** React + Vite (UI) wrapped with **Tauri 2** (native shell)
**Targets:** Web (browser), Windows (`.exe` / `.msi`), Android (`.apk` / `.aab`)

---

## How it fits together

- You write **one React app** with Vite. That's 95% of the work.
- `vite build` outputs plain HTML/JS/CSS (`dist/`), which is the website.
- **Tauri** takes that same `dist/` and puts it in a native window:
  - On **Windows** it uses WebView2 (Edge's engine), which is already installed.
  - On **Android** it uses the system WebView.
- Native features (files, notifications, storage, etc.) come from **Tauri plugins**. A small Rust core is included, but you rarely touch it.
- Apps are small, roughly 5–10 MB, versus 100 MB+ with Electron.

## Folder layout (after scaffolding)

```
project maneger/
├─ src/              ← React code (components, pages, hooks)
├─ public/
├─ index.html
├─ vite.config.ts
├─ package.json
└─ src-tauri/        ← Tauri shell
   ├─ src/           ← Rust entry (lib.rs / main.rs), rarely edited
   ├─ tauri.conf.json  ← app name, id, window size, icons, permissions
   ├─ capabilities/  ← which plugins/APIs the UI may use
   └─ gen/android/   ← generated Android Studio project (after `tauri android init`)
```

## Daily commands

| What | Command |
|---|---|
| Dev in browser (fastest loop) | `npm run dev` |
| Dev as Windows app | `npm run tauri dev` |
| Dev on Android (emulator/phone) | `npm run tauri android dev` |
| Build website | `npm run build` → `dist/` |
| Build Windows installer | `npm run tauri build` → `src-tauri/target/release/bundle/` |
| Build Android | `npm run tauri android build` → `src-tauri/gen/android/app/build/outputs/` |

---

## Prerequisites: status on this PC (checked 2026-12-05)

| Requirement | Status |
|---|---|
| Node.js + npm | ✅ Node v24.8.0, npm 11.6.0 |
| WebView2 runtime | ✅ installed |
| MSVC C++ Build Tools | ✅ VS Build Tools 2019 (C++ workload) |
| Java JDK (17+) | ✅ Temurin 21, `JAVA_HOME` set |
| Android SDK | ✅ at `%LOCALAPPDATA%\Android\Sdk` |
| Rust (rustup) | ✅ rustc/cargo 1.100.1, stable-msvc (installed system-wide 2026-12-05) |
| Android NDK | ✅ r30 (30.0.16248370) at `%LOCALAPPDATA%\Android\Sdk\ndk\30.0.16248370` |
| `ANDROID_HOME` / `NDK_HOME` env vars | ✅ set for the user account |
| Rust Android targets | ✅ aarch64, armv7, i686, x86_64 |
| Android cmdline-tools | ✅ `Sdk\cmdline-tools\latest` |

> All done. Open a **new** terminal (or restart VS Code) so the new PATH and env vars are picked up.

### Setup steps (already completed, kept for reference / a new PC)

1. **Install Rust:** download and run `rustup-init.exe` from https://rustup.rs (default options).
2. **Install the Android NDK:** Android Studio → Settings → Languages & Frameworks → Android SDK → *SDK Tools* tab → tick **NDK (Side by side)** → Apply.
3. **Set environment variables** (PowerShell, then restart the terminal):
   ```powershell
   [Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LOCALAPPDATA\Android\Sdk", "User")
   $ndk = Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\ndk" | Select-Object -Last 1
   [Environment]::SetEnvironmentVariable("NDK_HOME", $ndk.FullName, "User")
   ```
4. **Add the Rust Android targets:**
   ```powershell
   rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
   ```

Windows builds only need step 1. Android builds need all four.

---

## Build roadmap

1. **Scaffold:** `npm create tauri-app@latest` (React + TypeScript + Vite) into this folder.
2. **Windows first:** get `npm run tauri dev` showing the app in a native window.
3. **Responsive layout:** design for phone *and* desktop widths from day one (sidebar on desktop, bottom nav on mobile).
4. **Data storage:** use a Tauri plugin (`@tauri-apps/plugin-store` for simple data, or `plugin-sql` with SQLite for real data), wrapped in one `src/lib/storage.ts`, so the web build can fall back to `localStorage`.
5. **Android:** `npm run tauri android init`, then `npm run tauri android dev` on an emulator or a USB-connected phone.
6. **Icons and app identity:** `npm run tauri icon path/to/icon.png`; set the app name and id (e.g. `com.yourname.projectmaneger`) in `tauri.conf.json`.
7. **Release builds:** a signed `.msi` for Windows, and a signed `.aab` for Android (the Play Store needs a keystore).

## Gotchas to remember

- **Keep native calls behind one module.** Put anything that uses `@tauri-apps/*` in `src/lib/` and check `window.__TAURI_INTERNALS__` so the plain website still works in a browser.
- **Permissions are opt-in.** Each plugin must be allowed in `src-tauri/capabilities/*.json`, or calls fail silently or with a permission error.
- **The first Rust build is slow** (several minutes). Later builds are fast.
- **Android dev on a real phone:** enable Developer Options → USB debugging. The phone and PC must be on the same Wi‑Fi for hot reload.
- **Paths:** the folder name has a space (`project maneger`). Tauri handles it, but if any tool complains, that's the first suspect.
