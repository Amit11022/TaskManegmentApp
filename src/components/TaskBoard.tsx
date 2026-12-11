import { useState, type DragEvent } from 'react';
import { Plus } from 'lucide-react';
import { STATUS_OPTIONS } from '../constants/taskConfig';
import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { TaskCard } from './TaskCard';

interface TaskBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onChangePriority: (id: string, priority: TaskPriority) => void;
  onAddInColumn: (status: TaskStatus) => void;
  onTagClick: (tag: string) => void;
}

export function TaskBoard({
  tasks,
  onEdit,
  onDelete,
  onChangeStatus,
  onChangePriority,
  onAddInColumn,
  onTagClick,
}: TaskBoardProps) {
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  function handleDragStart(e: DragEvent<HTMLElement>, taskId: string) {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(e: DragEvent<HTMLElement>, status: TaskStatus) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== status) {
      setDragOverCol(status);
    }
  }

  function handleDrop(e: DragEvent<HTMLElement>, targetStatus: TaskStatus) {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onChangeStatus(taskId, targetStatus);
    }
  }

  return (
    <div className="board-grid" aria-label="Task board">
      {STATUS_OPTIONS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.value);
        const isOver = dragOverCol === col.value;

        return (
          <section
            key={col.value}
            className={`board-column ${isOver ? 'drag-over' : ''}`}
            aria-label={`${col.label} column`}
            onDragOver={(e) => handleDragOver(e, col.value)}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setDragOverCol(null);
              }
            }}
            onDrop={(e) => handleDrop(e, col.value)}
          >
            <div className="board-column-header">
              <h2 className="board-column-title">
                <span className={`column-dot status-${col.value}`} aria-hidden="true" />
                {col.label}
                <span className="tab-count">{colTasks.length}</span>
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label={`Add task to ${col.label}`}
                title={`Add task to ${col.label}`}
                onClick={() => onAddInColumn(col.value)}
              >
                <Plus size={15} />
              </button>
            </div>

            {colTasks.length === 0 ? (
              <div className="board-empty-hint">
                Drop tasks here or click + to add to {col.label}.
              </div>
            ) : (
              colTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  draggable
                  onDragStart={handleDragStart}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onChangeStatus={onChangeStatus}
                  onChangePriority={onChangePriority}
                  onTagClick={onTagClick}
                />
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}
