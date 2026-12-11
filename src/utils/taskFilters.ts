import { PRIORITY_WEIGHT } from '../constants/taskConfig';
import type { Task, TaskFilters, TaskSortBy, TaskStats } from '../types/task';

export const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: 'all',
  priority: 'all',
  sortBy: 'priority',
};

export function getLocalDateIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetLocalDateIso(offsetDays: number, baseDate: Date = new Date()): string {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
  return getLocalDateIso(copy);
}

function compareBySort(a: Task, b: Task, sortBy: TaskSortBy): number {
  switch (sortBy) {
    case 'priority': {
      const weightDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (weightDiff !== 0) return weightDiff;
      return b.updatedAt.localeCompare(a.updatedAt);
    }
    case 'newest':
      return b.createdAt.localeCompare(a.createdAt);
    case 'oldest':
      return a.createdAt.localeCompare(b.createdAt);
    case 'dueDate': {
      if (a.dueDate && b.dueDate) {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp !== 0) return cmp;
      } else if (a.dueDate) {
        return -1;
      } else if (b.dueDate) {
        return 1;
      }
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    }
    case 'title':
      return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
  }
}

export function filterAndSortTasks(tasks: Task[], filters: TaskFilters): Task[] {
  const query = filters.search.trim().toLowerCase().replace(/^#/, '');

  const filtered = tasks.filter((task) => {
    if (filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (!query) {
      return true;
    }

    const haystack = [task.title, task.description, ...task.tags].join(' ').toLowerCase();
    return haystack.includes(query);
  });

  return [...filtered].sort((a, b) => compareBySort(a, b, filters.sortBy));
}

export function computeTaskStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  let todo = 0;
  let inProgress = 0;
  let done = 0;
  let urgentOrHighOpen = 0;

  for (const task of tasks) {
    if (task.status === 'todo') todo += 1;
    else if (task.status === 'in_progress') inProgress += 1;
    else done += 1;

    if (task.status !== 'done' && (task.priority === 'urgent' || task.priority === 'high')) {
      urgentOrHighOpen += 1;
    }
  }

  const completionRate = total === 0 ? 0 : Math.round((done / total) * 100);

  return {
    total,
    todo,
    inProgress,
    done,
    urgentOrHighOpen,
    completionRate,
  };
}

export function isTaskOverdue(task: Task, todayIso = getLocalDateIso()): boolean {
  if (!task.dueDate || task.status === 'done') return false;
  return task.dueDate < todayIso;
}

export function formatDueDate(dueDate?: string, baseDate: Date = new Date()): string | null {
  if (!dueDate) return null;
  const today = getLocalDateIso(baseDate);
  const tomorrow = getOffsetLocalDateIso(1, baseDate);
  const yesterday = getOffsetLocalDateIso(-1, baseDate);

  if (dueDate === today) return 'Today';
  if (dueDate === tomorrow) return 'Tomorrow';
  if (dueDate === yesterday) return 'Yesterday';

  const parsed = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dueDate;
  return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
