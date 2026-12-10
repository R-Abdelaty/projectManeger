import { useEffect, useState } from "react";
import { findUpdate, inApp, type Update } from "../updates";
import { UpdateIcon } from "../icons";
import type { Toast } from "../App";

const EVERY = 30 * 60 * 1000; // check again every 30 minutes while the app is open

// A small button in the top corner that only appears when a newer version is on GitHub.
export function UpdateBadge({ toast }: { toast: (t: Toast) => void }) {
  const [update, setUpdate] = useState<Update | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!inApp) return;
    const look = () => findUpdate().then(setUpdate).catch(() => {}); // offline etc: try later
    look();
    const t = setInterval(look, EVERY);
    return () => clearInterval(t);
  }, []);

  if (!update) return null;

  async function install() {
    if (!update || busy) return;
    setBusy(true);
    try {
      await update.install();
    } catch (e) {
      toast({ text: `Update failed: ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className="round update-badge"
      onClick={install}
      disabled={busy}
      aria-label={`Update to version ${update.version}`}
      title={`Update to v${update.version}`}
    >
      {busy ? <span className="spin" /> : <UpdateIcon size={22} />}
      <i className="update-dot" aria-hidden="true" />
    </button>
  );
}
