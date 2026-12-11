import { useState, type FormEvent } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants/taskConfig';
import type { TaskDraft, TaskPriority, TaskStatus } from '../types/task';

interface QuickAddBarProps {
  onAdd: (draft: TaskDraft) => void;
  onExpandDetails: (prefill: Partial<TaskDraft>) => void;
}

export function QuickAddBar({ onAdd, onExpandDetails }: QuickAddBarProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      description: '',
      priority,
      status,
      tags: [],
    });
    setTitle('');
  }

  function handleExpand() {
    onExpandDetails({
      title: title.trim(),
      priority,
      status,
    });
    setTitle('');
  }

  return (
    <form className="quick-add-card" onSubmit={handleSubmit} aria-label="Quick add task">
      <input
        type="text"
        className="quick-add-input"
        placeholder="Quick add a task title and press Enter..."
        aria-label="Quick add task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <select
        className="quick-add-select"
        aria-label="Quick add status"
        value={status}
        onChange={(e) => setStatus(e.target.value as TaskStatus)}
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        className="quick-add-select"
        aria-label="Quick add priority"
        value={priority}
        onChange={(e) => setPriority(e.target.value as TaskPriority)}
      >
        {PRIORITY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        className="btn btn-ghost btn-icon"
        aria-label="Add with full details"
        title="Add with description, due date, and tags"
        onClick={handleExpand}
      >
        <SlidersHorizontal size={15} />
      </button>

      <button type="submit" className="btn btn-primary" disabled={!title.trim()}>
        <Plus size={15} />
        Add
      </button>
    </form>
  );
}
