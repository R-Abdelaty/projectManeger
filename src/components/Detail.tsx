import { useEffect, useRef, useState } from "react";
import { PHASES, PHASE_LABEL, type CardImage, type Project, type ProjectData } from "../types";
import { CropEditor } from "./CropEditor";
import { saveProject, removeProject } from "../firebase";
import { uploadPicture, uploadsReady, missingSetup, cardUrl } from "../cloudinary";
import { dueLabel, isOverdue } from "../dates";
import { Ring } from "./Ring";
import {
  PhaseIcon, PauseIcon, CheckIcon, CloseIcon, ImageIcon, CropIcon, ArchiveIcon, TrashIcon, CalendarIcon,
} from "../icons";
import type { Toast } from "../App";

type TextField = "name" | "nextTask" | "notes";

type Props = {
  project: Project;
  onClose: () => void;
  onDelete: () => void;
  onArchive: () => void;
  toast: (t: Toast) => void;
};

export function Detail({ project, onClose, onDelete, onArchive, toast }: Props) {
  const p = project;

  // Text fields are edited locally and saved shortly after you stop typing.
  const [draft, setDraft] = useState({ name: p.name, nextTask: p.nextTask, notes: p.notes });
  const pending = useRef<Partial<ProjectData>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focused = useRef<TextField | null>(null);
  const [uploading, setUploading] = useState(false);
  // Picture open in the crop editor; a fresh upload is kept (uncropped) even if you cancel.
  const [cropping, setCropping] = useState<{ image: CardImage; isNew: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLInputElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const projectRef = useRef(p);
  projectRef.current = p;

  const flush = () => {
    clearTimeout(timer.current);
    if (Object.keys(pending.current).length) {
      saveProject(p.id, pending.current);
      pending.current = {};
    }
  };

  const edit = (field: TextField, value: string) => {
    setDraft((d) => ({ ...d, [field]: value }));
    pending.current[field] = value;
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 500);
  };

  // Changes from another device (or undo) flow in, except into the field you're typing in.
  useEffect(() => {
    setDraft((d) => ({
      name: focused.current === "name" ? d.name : p.name,
      nextTask: focused.current === "nextTask" ? d.nextTask : p.nextTask,
      notes: focused.current === "notes" ? d.notes : p.notes,
    }));
  }, [p.name, p.nextTask, p.notes]);

  // Grow the notepad with its text.
  useEffect(() => {
    const t = notesRef.current;
    if (t) { t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; }
  }, [draft.notes]);

  const finish = () => {
    flush();
    const d = draftRef.current;
    const blank = !d.name.trim() && !d.nextTask.trim() && !d.notes.trim() && !projectRef.current.image;
    if (blank) removeProject(p.id); // a new card you never filled in
    onClose();
  };

  // Opening a card adds a history step (see openCard in App), so the phone's back button
  // closes the card instead of leaving the app. Every other way of closing steps back too.
  const close = () => {
    if (history.state?.card === p.id) history.back(); // finish() runs on the popstate
    else finish();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onPop = () => finish();
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function tick() {
    const prev = { nextTask: draft.nextTask, due: p.due };
    if (!prev.nextTask.trim()) return;
    flush();
    setDraft((d) => ({ ...d, nextTask: "" }));
    saveProject(p.id, { nextTask: "", due: null });
    nextRef.current?.focus();
    toast({
      text: `Done: ${prev.nextTask}`,
      undo: () => { saveProject(p.id, prev); setDraft((d) => ({ ...d, nextTask: prev.nextTask })); },
    });
  }

  async function pickPicture(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const image = await uploadPicture(file);
      setCropping({ image, isNew: true });
    } catch (e) {
      toast({ text: e instanceof Error ? e.message : "Upload failed" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={p.name || "Project"}>
        <div className="hero">
          {p.image ? (
            <img src={cardUrl(p.image, 1200)} alt="" />
          ) : (
            <div className="card-blank" />
          )}
          <div className="hero-shade" />
          <button className="round glass hero-close" onClick={close} aria-label="Close">
            <CloseIcon />
          </button>
          <div className="hero-tools">
            {p.image && (
              <button
                className="round glass"
                onClick={() => setCropping({ image: p.image!, isNew: false })}
                aria-label="Crop picture"
                title="Crop picture"
              >
                <CropIcon />
              </button>
            )}
            <button
              className="round glass"
              onClick={() => (uploadsReady ? fileRef.current?.click() : toast({ text: missingSetup }))}
              aria-label="Change picture"
              title="Change picture"
              disabled={uploading}
            >
              {uploading ? <span className="spin" /> : <ImageIcon />}
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden
            onChange={(e) => pickPicture(e.target.files?.[0])} />
          <div className="hero-title">
            <input
              className="name"
              value={draft.name}
              placeholder="Project name"
              autoFocus={!p.name}
              onFocus={() => (focused.current = "name")}
              onBlur={() => (focused.current = null)}
              onChange={(e) => edit("name", e.target.value)}
              aria-label="Project name"
            />
            <Ring phase={p.phase} paused={p.paused} size={64} />
          </div>
        </div>

        <div className="body">
          <div className="next">
            <button
              className="tick"
              onClick={tick}
              disabled={!draft.nextTask.trim()}
              aria-label="Mark next task done"
              title="Done"
            >
              <CheckIcon size={22} />
            </button>
            <input
              ref={nextRef}
              value={draft.nextTask}
              placeholder="What's next?"
              onFocus={() => (focused.current = "nextTask")}
              onBlur={() => (focused.current = null)}
              onChange={(e) => edit("nextTask", e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
              aria-label="Next task"
            />
            <label className={`due-pick${p.due ? " set" : ""}${p.due && isOverdue(p.due) ? " late" : ""}`}
              title="Due date">
              <CalendarIcon size={18} />
              <span>{p.due ? dueLabel(p.due) : ""}</span>
              <input
                type="date"
                value={p.due ?? ""}
                onChange={(e) => saveProject(p.id, { due: e.target.value || null })}
                aria-label="Due date"
              />
            </label>
            {p.due && (
              <button className="clear-due" onClick={() => saveProject(p.id, { due: null })}
                aria-label="Remove due date"><CloseIcon size={16} /></button>
            )}
          </div>

          <div className="phases" role="radiogroup" aria-label="Phase">
            {PHASES.map((ph) => (
              <button
                key={ph}
                role="radio"
                aria-checked={p.phase === ph}
                className={`pill${p.phase === ph ? " on" : ""}`}
                onClick={() => saveProject(p.id, { phase: ph })}
              >
                <PhaseIcon phase={ph} size={20} />
                {PHASE_LABEL[ph]}
              </button>
            ))}
            <button
              className={`pill pause${p.paused ? " on" : ""}`}
              aria-pressed={p.paused}
              onClick={() => saveProject(p.id, { paused: !p.paused })}
            >
              <PauseIcon size={20} />
              {p.paused ? "Paused" : "Pause"}
            </button>
          </div>

          <textarea
            ref={notesRef}
            className="notes"
            value={draft.notes}
            placeholder="Notes and thoughts…"
            onFocus={() => (focused.current = "notes")}
            onBlur={() => (focused.current = null)}
            onChange={(e) => edit("notes", e.target.value)}
            aria-label="Notes"
          />

          <div className="foot">
            <button className="pill quiet" onClick={() => { flush(); onArchive(); }}>
              <ArchiveIcon size={20} /> {p.archived ? "Unarchive" : "Archive"}
            </button>
            <button className="pill quiet danger" onClick={() => { flush(); onDelete(); }}>
              <TrashIcon size={20} /> Delete
            </button>
          </div>
        </div>
      </div>

      {cropping && (
        <CropEditor
          image={cropping.image}
          name={draft.name}
          onSave={(crop, wideCrop) => {
            saveProject(p.id, { image: { ...cropping.image, crop, wideCrop } });
            setCropping(null);
          }}
          onCancel={() => {
            if (cropping.isNew) saveProject(p.id, { image: cropping.image });
            setCropping(null);
          }}
        />
      )}
    </div>
  );
}
