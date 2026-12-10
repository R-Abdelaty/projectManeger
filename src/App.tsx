import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import type { Project } from "./types";
import {
  watchProjects,
  createProject,
  saveProject,
  removeProject,
  restoreProject,
  saveOrder,
  onWriteError,
} from "./firebase";
import { Card } from "./components/Card";
import { Detail } from "./components/Detail";
import { UpdateBadge } from "./components/UpdateBadge";
import { ArchiveIcon, BackIcon, PlusIcon } from "./icons";
export type Toast = { text: string; undo?: () => void };

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const justDragged = useRef(false);

  useEffect(() => {
    onWriteError(setError);
    return watchProjects(
      (list) => { setProjects(list); setLoaded(true); setError(""); },
      (msg) => { setError(msg); setLoaded(true); },
    );
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const visible = useMemo(
    () => projects.filter((p) => p.archived === showArchived),
    [projects, showArchived],
  );
  const archivedCount = projects.filter((p) => p.archived).length;
  const open = projects.find((p) => p.id === openId) ?? null;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    setTimeout(() => { justDragged.current = false; }, 0);
    if (!over || active.id === over.id) return;
    const from = visible.findIndex((p) => p.id === active.id);
    const to = visible.findIndex((p) => p.id === over.id);
    const moved = arrayMove(visible, from, to);
    const others = projects.filter((p) => p.archived !== showArchived);
    const all = showArchived ? [...others, ...moved] : [...moved, ...others];
    setProjects(all.map((p, i) => ({ ...p, order: i })));
    saveOrder(all.map((p) => p.id));
  }

  // Each open card is a history step, so Android's back button returns to the grid.
  function show(id: string) {
    history.pushState({ card: id }, "");
    setOpenId(id);
  }

  // Close from outside the card (delete, archive): step back so no stale history step is left.
  function leaveCard() {
    if (history.state?.card) history.back();
    else setOpenId(null);
  }

  function addProject() {
    const order = projects.reduce((m, p) => Math.max(m, p.order), -1) + 1;
    setShowArchived(false);
    show(createProject(order));
  }

  function openCard(id: string) {
    if (justDragged.current) return;
    show(id);
  }

  function deleteProject(p: Project) {
    leaveCard();
    removeProject(p.id);
    setToast({ text: `Deleted ${p.name || "project"}`, undo: () => restoreProject(p) });
  }

  function toggleArchive(p: Project) {
    leaveCard();
    saveProject(p.id, { archived: !p.archived });
    setToast({
      text: p.archived ? `Back on the grid` : `Archived ${p.name || "project"}`,
      undo: () => saveProject(p.id, { archived: p.archived }),
    });
  }

  return (
    <div className="app">
      <UpdateBadge toast={setToast} />
      {error && <div className="error" role="alert">{error}</div>}

      {showArchived && (
        <button className="pill back" onClick={() => setShowArchived(false)}>
          <BackIcon size={20} /> Archived
        </button>
      )}

      {loaded && visible.length === 0 && (
        <div className="empty">
          {showArchived ? (
            <p>Nothing archived.</p>
          ) : (
            <button className="empty-add" onClick={addProject}>
              <span className="round big"><PlusIcon size={32} /></span>
              New project
            </button>
          )}
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={() => { justDragged.current = true; }}
        onDragEnd={onDragEnd}
        onDragCancel={() => { justDragged.current = false; }}
      >
        <SortableContext items={visible.map((p) => p.id)} strategy={rectSortingStrategy}>
          <div className="grid">
            {visible.map((p) => (
              <Card key={p.id} project={p} onOpen={() => openCard(p.id)} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="fabs">
        {(archivedCount > 0 || showArchived) && (
          <button
            className={`round${showArchived ? " active" : ""}`}
            onClick={() => setShowArchived((s) => !s)}
            aria-label={showArchived ? "Show active projects" : `Show archived (${archivedCount})`}
            title={showArchived ? "Active projects" : `Archived (${archivedCount})`}
          >
            <ArchiveIcon />
          </button>
        )}
        {!showArchived && (
          <button className="round big primary" onClick={addProject} aria-label="New project" title="New project">
            <PlusIcon size={30} />
          </button>
        )}
      </div>

      {open && (
        <Detail
          key={open.id}
          project={open}
          onClose={() => setOpenId(null)}
          onDelete={() => deleteProject(open)}
          onArchive={() => toggleArchive(open)}
          toast={setToast}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && (
            <button onClick={() => { toast.undo!(); setToast(null); }}>Undo</button>
          )}
        </div>
      )}
    </div>
  );
}
