import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Project } from "../types";
import { cardUrl, WIDE_ASPECT } from "../cloudinary";
import { dueLabel, isOverdue } from "../dates";
import { Ring } from "./Ring";
import { CalendarIcon } from "../icons";

export function Card({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card${isDragging ? " dragging" : ""}${project.archived ? " archived" : ""}`}
      {...attributes}
      {...listeners}
      role="button"
      aria-label={`${project.name || "Untitled"}. Next: ${project.nextTask || "nothing set"}`}
      onClick={onOpen}
      onKeyDown={(e) => {
        listeners?.onKeyDown?.(e);
        if (e.key === "Enter") onOpen();
      }}
    >
      {project.image ? (
        <picture>
          <source media="(max-width: 600px)" srcSet={cardUrl(project.image, 900, WIDE_ASPECT)} />
          <img className="card-img" src={cardUrl(project.image)} alt="" draggable={false} loading="lazy" />
        </picture>
      ) : (
        <div className="card-img card-blank" />
      )}
      <div className="card-shade" />
      <div className="card-ring">
        <Ring phase={project.phase} paused={project.paused} />
      </div>
      <div className="card-text">
        <div className="card-name">{project.name || "Untitled"}</div>
        <div className={`card-next${project.nextTask ? "" : " empty"}`}>
          {project.nextTask || "What's next?"}
        </div>
        {project.due && project.nextTask && (
          <span className={`due${isOverdue(project.due) ? " late" : ""}`}>
            <CalendarIcon size={14} />
            {dueLabel(project.due)}
          </span>
        )}
      </div>
    </div>
  );
}
