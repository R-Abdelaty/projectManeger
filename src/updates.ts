// Self-updates from GitHub releases. The latest release on the repo IS the latest version:
// publishing one (see .github/workflows/release.yml) is how an update goes out.
//
// Windows: Tauri's updater reads latest.json from the release, checks the download's signature
//          against the public key in tauri.conf.json, installs over the app and restarts it.
// Android: apps can't replace themselves, so it opens the release's APK; Android then shows
//          its install prompt. Same signing key, so it updates in place and keeps the app's data.
// Website: always serves the latest build, so it never checks.

import { getVersion } from "@tauri-apps/api/app";

const REPO = "R-Abdelaty/projectManeger";
const APK_URL = `https://github.com/${REPO}/releases/latest/download/RamysLab.apk`;

export const inApp = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
const isAndroid = /Android/i.test(navigator.userAgent);

export type Update = { version: string; install: () => Promise<void> };

// "0.1.10" > "0.1.9"
function newer(a: string, b: string) {
  const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0;
  }
  return false;
}

export async function findUpdate(): Promise<Update | null> {
  if (!inApp) return null;

  if (!isAndroid) {
    const { check } = await import("@tauri-apps/plugin-updater");
    const u = await check();
    if (!u) return null;
    return {
      version: u.version,
      install: async () => {
        await u.downloadAndInstall(); // on Windows the installer closes the app and reopens it
        const { relaunch } = await import("@tauri-apps/plugin-process");
        await relaunch();
      },
    };
  }

  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) return null;
  const release = await res.json();
  const latest = String(release.tag_name ?? "").replace(/^v/, "");
  const hasApk = (release.assets ?? []).some((a: { name: string }) => a.name === "RamysLab.apk");
  if (!latest || !hasApk || !newer(latest, await getVersion())) return null;
  return {
    version: latest,
    install: async () => {
      const { openUrl } = await import("@tauri-apps/plugin-opener");
      await openUrl(APK_URL);
    },
  };
}
