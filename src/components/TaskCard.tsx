import type { DragEvent } from 'react';
import { Calendar, Check, ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants/taskConfig';
import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { formatDueDate, isTaskOverdue } from '../utils/taskFilters';

interface TaskCardProps {
  task: Task;
  draggable?: boolean;
  onDragStart?: (e: DragEvent<HTMLElement>, taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onChangePriority: (id: string, priority: TaskPriority) => void;
  onTagClick?: (tag: string) => void;
}

export function TaskCard({
  task,
  draggable = false,
  onDragStart,
  onEdit,
  onDelete,
  onChangeStatus,
  onChangePriority,
  onTagClick,
}: TaskCardProps) {
  const isDone = task.status === 'done';
  const overdue = isTaskOverdue(task);
  const dueLabel = formatDueDate(task.dueDate);

  return (
    <article
      className={`task-card ${isDone ? 'is-done' : ''}`}
      data-priority={task.priority}
      data-testid={`task-card-${task.id}`}
      draggable={draggable}
      onDragStart={draggable && onDragStart ? (e) => onDragStart(e, task.id) : undefined}
    >
      <div className="task-card-main">
        <button
          type="button"
          className={`complete-toggle ${isDone ? 'checked' : ''}`}
          aria-label={isDone ? `Mark "${task.title}" as to do` : `Mark "${task.title}" as done`}
          aria-pressed={isDone}
          onClick={() => onChangeStatus(task.id, isDone ? 'todo' : 'done')}
        >
          <Check size={13} strokeWidth={3} />
        </button>

        <div className="task-body">
          <div className="task-title-row">
            <h3 className="task-title">{task.title}</h3>
          </div>

          {task.description && <p className="task-desc">{task.description}</p>}

          {(task.tags.length > 0 || dueLabel) && (
            <div className="task-meta-row">
              {dueLabel && (
                <span className={`due-chip ${overdue ? 'overdue' : ''}`}>
                  <Calendar size={12} aria-hidden="true" />
                  {overdue ? `Overdue · ${dueLabel}` : `Due ${dueLabel}`}
                </span>
              )}
              {task.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="tag-chip"
                  title={`Filter by #${tag}`}
                  onClick={() => onTagClick?.(tag)}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="task-card-actions">
        <div className="pill-select-wrap">
          <span className={`pill-dot status-${task.status}`} aria-hidden="true" />
          <select
            className={`pill-select status-${task.status}`}
            aria-label={`Status for ${task.title}`}
            value={task.status}
            onChange={(e) => onChangeStatus(task.id, e.target.value as TaskStatus)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown size={12} className="pill-chevron" aria-hidden="true" />
        </div>

        <div className="pill-select-wrap">
          <span className={`pill-dot priority-${task.priority}`} aria-hidden="true" />
          <select
            className={`pill-select priority-${task.priority}`}
            aria-label={`Priority for ${task.title}`}
            value={task.priority}
            onChange={(e) => onChangePriority(task.id, e.target.value as TaskPriority)}
          >
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown size={12} className="pill-chevron" aria-hidden="true" />
        </div>

        <div className="action-btn-group">
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label={`Edit ${task.title}`}
            title="Edit task"
            onClick={() => onEdit(task)}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost btn-icon"
            aria-label={`Delete ${task.title}`}
            title="Delete task"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
