import { useEffect, useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants/taskConfig';
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../types/task';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  prefill?: Partial<TaskDraft>;
  defaultStatus?: TaskStatus;
  onClose: () => void;
  onSave: (draft: TaskDraft) => void;
}

export function TaskModal({
  isOpen,
  editingTask,
  prefill,
  defaultStatus = 'todo',
  onClose,
  onSave,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [error, setError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setStatus(editingTask.status);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate ?? '');
      setTagsText(editingTask.tags.join(', '));
    } else {
      setTitle(prefill?.title ?? '');
      setDescription(prefill?.description ?? '');
      setStatus(prefill?.status ?? defaultStatus);
      setPriority(prefill?.priority ?? 'medium');
      setDueDate(prefill?.dueDate ?? '');
      setTagsText(prefill?.tags ? prefill.tags.join(', ') : '');
    }
    setError('');

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask, prefill, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    const tags = tagsText
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

    onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      dueDate: dueDate || undefined,
      tags,
    });
    onClose();
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-header">
          <h2 id="task-modal-title">{editingTask ? 'Edit Task' : 'Create Task'}</h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="task-title-input">Title *</label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              placeholder="What needs to get done?"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
            />
            {error && <span className="field-error">{error}</span>}
          </div>

          <div className="field">
            <label htmlFor="task-desc-input">Description</label>
            <textarea
              id="task-desc-input"
              rows={3}
              placeholder="Add context, links, or acceptance criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Priority</label>
            <div className="priority-picker" role="group" aria-label="Task priority">
              {PRIORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`priority-option priority-${opt.value} ${
                    priority === opt.value ? 'selected' : ''
                  }`}
                  aria-pressed={priority === opt.value}
                  onClick={() => setPriority(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="task-status-input">Status</label>
              <select
                id="task-status-input"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="task-due-input">Due Date</label>
              <input
                id="task-due-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="task-tags-input">Tags (comma separated)</label>
            <input
              id="task-tags-input"
              type="text"
              placeholder="e.g. frontend, sprint-4, urgent"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
