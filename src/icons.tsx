import linkedinLogo from "./assets/linkedin.png";
import type { Phase } from "./types";

type P = { size?: number };

// Phase icons: your Material Symbols files, drawn in the current text colour.
const fill = (d: string) => ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const PlanIcon = fill(
  "M5,21q-0.83,0-1.41-0.59T3,19V5Q3,4.17 3.59,3.59T5,3h8.93l-2,2H5V19H19V12.05l2-2V19q0,0.82-0.59,1.41T19,21H5Zm7-9ZM9,15V10.75l9.18-9.18q0.3-0.3 0.68-0.45q0.38-0.15 0.75-0.15q0.4,0 0.76,0.15q0.36,0.15 0.66,0.45L22.43,3q0.28,0.3 0.43,0.66T23,4.4T22.86,5.14T22.43,5.8L13.25,15H9ZM21.03,4.4L19.63,3l1.4,1.4ZM11,13h1.4l5.8-5.8L17.5,6.5L16.78,5.8L11,11.58V13Zm6.5-6.5L16.78,5.8L17.5,6.5l0.7,0.7L17.5,6.5Z",
);
export const WorkIcon = fill(
  "M18.9,21l-5.48-5.48l2.1-2.1L21,18.9L18.9,21ZM5.1,21L3,18.9L9.9,12L8.2,10.3L7.5,11L6.23,9.73v2.05l-0.7,0.7L2.5,9.45l0.7-0.7H5.25L4,7.5L7.55,3.95q0.5-0.5 1.07-0.73T9.8,3t1.18,0.22t1.07,0.73l-2.3,2.3L11,7.5L10.3,8.2L12,9.9l2.25-2.25q-0.1-0.27-0.16-0.57t-0.06-0.6q0-1.47 1.01-2.49t2.49-1.01q0.38,0 0.71,0.07q0.34,0.08 0.69,0.23L16.45,5.75l1.8,1.8l2.48-2.48q0.18,0.35 0.24,0.69t0.06,0.71q0,1.48-1.01,2.49Q19,9.98 17.53,9.98q-0.3,0-0.6-0.05q-0.3-0.05-0.57-0.17L5.1,21Z",
);
export const CheckIcon = fill("M9.55,18l-5.7-5.7l1.43-1.42l4.28,4.28l9.18-9.18L20.15,7.4L9.55,18Z");
export const PauseIcon = fill(
  "M13,19V5h6V19H13ZM5,19V5h6V19H5Zm10-2h2V7H15V17ZM7,17H9V7H7V17ZM7,7V17V7Zm8,0V17V7Z",
);
export const LinkedInIcon = ({ size = 24 }: P) => (
  <img src={linkedinLogo} width={size} height={size} alt="" draggable={false} />
);

export function PhaseIcon({ phase, paused, size }: { phase: Phase; paused?: boolean; size?: number }) {
  if (paused) return <PauseIcon size={size} />;
  if (phase === "planning") return <PlanIcon size={size} />;
  if (phase === "working") return <WorkIcon size={size} />;
  if (phase === "posting") return <LinkedInIcon size={size} />;
  return <CheckIcon size={size} />;
}

// Simple line icons for the few controls.
const line = (children: React.ReactNode) => ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const PlusIcon = line(<path d="M12 5v14M5 12h14" />);
export const CloseIcon = line(<path d="M6 6l12 12M18 6L6 18" />);
export const ImageIcon = line(<><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>);
export const CropIcon = line(<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14" />);
export const ArchiveIcon =line(<><rect x="3" y="4" width="18" height="5" rx="1.5" /><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4" /></>);
export const TrashIcon = line(<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />);
export const CalendarIcon = line(<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></>);
export const BackIcon = line(<path d="M15 5l-7 7 7 7" />);
export const UpdateIcon = line(<path d="M12 4v11M7 10l5 5 5-5M5 20h14" />);
