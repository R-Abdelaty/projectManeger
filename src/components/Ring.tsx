import { PHASES, type Phase } from "../types";
import { PhaseIcon } from "../icons";

// Four separate bars, one per phase. Planning fills 1, Working 2,
// LinkedIn posting 3 (one still missing), Complete all 4. Paused turns it grey.
export function Ring({ phase, paused, size = 56 }: { phase: Phase; paused: boolean; size?: number }) {
  const filled = PHASES.indexOf(phase) + 1;
  const r = 27;
  const c = 2 * Math.PI * r;
  const gap = 24; // degrees between bars
  const seg = (c * (90 - gap)) / 360;
  return (
    <span className={`ring${paused ? " paused" : ""}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            className={i < filled ? "bar on" : "bar"}
            cx="32" cy="32" r={r}
            fill="none" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={`${seg} ${c}`}
            transform={`rotate(${-90 + i * 90 + gap / 2} 32 32)`}
          />
        ))}
      </svg>
      <span className="ring-icon">
        <PhaseIcon phase={phase} paused={paused} size={Math.round(size * 0.38)} />
      </span>
    </span>
  );
}
