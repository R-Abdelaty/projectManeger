import { useEffect, useState } from "react";
import App from "../App";

const LENGTH = 4;
// SHA-256 of "project-maneger:" + PIN. To change the PIN, run in the project folder:
//   node -e "console.log(require('crypto').createHash('sha256').update('project-maneger:NEWPIN').digest('hex'))"
// and paste the result here.
const PIN_HASH = "f5b01acd5542a67cf6848712a31190dade86ea39f5dcac5270f243a7d482a8ae";
const KEY = "pm-unlocked"; // stays unlocked until the app/tab is closed

async function hashPin(pin: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`project-maneger:${pin}`));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

const readUnlocked = () => {
  try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; }
};
const rememberUnlocked = () => {
  try { sessionStorage.setItem(KEY, "1"); } catch { /* private mode: just ask again next time */ }
};

export function PinLock() {
  const [unlocked, setUnlocked] = useState(readUnlocked);
  const [pin, setPin] = useState("");
  const [shake, setShake] = useState(false);

  async function check(value: string) {
    if ((await hashPin(value)) === PIN_HASH) {
      rememberUnlocked();
      setUnlocked(true);
    } else {
      setShake(true);
      setTimeout(() => { setShake(false); setPin(""); }, 380);
    }
  }

  function press(d: string) {
    if (shake) return;
    setPin((p) => {
      if (p.length >= LENGTH) return p;
      const next = p + d;
      if (next.length === LENGTH) check(next);
      return next;
    });
  }
  const back = () => setPin((p) => p.slice(0, -1));

  useEffect(() => {
    if (unlocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (unlocked) return <App />;

  return (
    <div className="lock">
      <div className={`dots${shake ? " shake" : ""}`} role="status" aria-label={`PIN: ${pin.length} of ${LENGTH} digits`}>
        {Array.from({ length: LENGTH }, (_, i) => (
          <span key={i} className={i < pin.length ? "on" : ""} />
        ))}
      </div>
      <div className="keypad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} className="key" onClick={() => press(d)}>{d}</button>
        ))}
        <span />
        <button className="key" onClick={() => press("0")}>0</button>
        <button className="key quiet" onClick={back} aria-label="Delete digit">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zM17 9l-6 6M11 9l6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
