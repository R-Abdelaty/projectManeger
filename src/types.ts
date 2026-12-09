export type Phase = "planning" | "working" | "posting" | "complete";

export const PHASES: Phase[] = ["planning", "working", "posting", "complete"];

export const PHASE_LABEL: Record<Phase, string> = {
  planning: "Planning / buying",
  working: "Working",
  posting: "LinkedIn posting",
  complete: "Complete",
};

// Crop area in the original picture's pixels.
export type Crop = { x: number; y: number; width: number; height: number };

// crop: the 4:5 desktop card. wideCrop: the 16:10 phone card (pictures cropped before it existed have none).
export type CardImage = { publicId: string; url: string; crop?: Crop | null; wideCrop?: Crop | null };

export type Project = {
  id: string;
  name: string;
  nextTask: string;
  due: string | null; // "YYYY-MM-DD", local date
  phase: Phase;
  paused: boolean;
  order: number;
  image: CardImage | null;
  notes: string;
  archived: boolean;
};

export type ProjectData = Omit<Project, "id">;

export const blankProject = (order: number): ProjectData => ({
  name: "",
  nextTask: "",
  due: null,
  phase: "planning",
  paused: false,
  order,
  image: null,
  notes: "",
  archived: false,
});
