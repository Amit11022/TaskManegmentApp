import type { Task, TaskPriority, TaskStatus } from '../types/task';

export const STORAGE_KEY = 'taskflow.tasks.v1';

export const STATUS_OPTIONS: ReadonlyArray<{
  value: TaskStatus;
  label: string;
  shortLabel: string;
}> = [
  { value: 'todo', label: 'To Do', shortLabel: 'To Do' },
  { value: 'in_progress', label: 'In Progress', shortLabel: 'In Progress' },
  { value: 'done', label: 'Done', shortLabel: 'Done' },
];

export const PRIORITY_OPTIONS: ReadonlyArray<{
  value: TaskPriority;
  label: string;
  weight: number;
}> = [
  { value: 'urgent', label: 'Urgent', weight: 4 },
  { value: 'high', label: 'High', weight: 3 },
  { value: 'medium', label: 'Medium', weight: 2 },
  { value: 'low', label: 'Low', weight: 1 },
];

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function createInitialSeedTasks(): Task[] {
  const now = Date.now();
  const iso = (offsetMinutes: number) => new Date(now + offsetMinutes * 60_000).toISOString();
  const day = (offsetDays: number) => {
    const base = new Date(now);
    const target = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
    const y = target.getFullYear();
    const m = String(target.getMonth() + 1).padStart(2, '0');
    const d = String(target.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  return [
    {
      id: 'seed-1',
      title: 'Finalize Q4 product roadmap priorities',
      description: 'Review stakeholder requests and rank deliverables by customer impact and engineering effort.',
      status: 'in_progress',
      priority: 'urgent',
      dueDate: day(1),
      tags: ['planning', 'product'],
      createdAt: iso(-240),
      updatedAt: iso(-45),
    },
    {
      id: 'seed-2',
      title: 'Audit keyboard accessibility in task modal',
      description: 'Verify Escape closes the dialog, focus lands on the title field, and Tab navigation flows cleanly.',
      status: 'todo',
      priority: 'high',
      dueDate: day(2),
      tags: ['a11y', 'ui'],
      createdAt: iso(-180),
      updatedAt: iso(-180),
    },
    {
      id: 'seed-3',
      title: 'Refresh weekly sprint metrics summary',
      description: 'Compile cycle time and completed story points for Monday standup.',
      status: 'todo',
      priority: 'medium',
      dueDate: day(4),
      tags: ['ops'],
      createdAt: iso(-120),
      updatedAt: iso(-120),
    },
    {
      id: 'seed-4',
      title: 'Configure Local Storage persistence layer',
      description: 'Persist tasks automatically on every change and recover gracefully from invalid JSON.',
      status: 'done',
      priority: 'low',
      dueDate: day(0),
      tags: ['engineering'],
      createdAt: iso(-360),
      updatedAt: iso(-60),
    },
  ];
}
