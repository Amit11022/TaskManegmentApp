import { PRIORITY_WEIGHT, STORAGE_KEY, createInitialSeedTasks } from '../constants/taskConfig';
import type { Task, TaskPriority, TaskStatus } from '../types/task';

const VALID_STATUSES = new Set<TaskStatus>(['todo', 'in_progress', 'done']);
const VALID_PRIORITIES = new Set<TaskPriority>(['low', 'medium', 'high', 'urgent']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeTask(raw: unknown): Task | null {
  if (!isRecord(raw)) return null;

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id : null;
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : null;
  if (!id || !title) return null;

  const status: TaskStatus =
    typeof raw.status === 'string' && VALID_STATUSES.has(raw.status as TaskStatus)
      ? (raw.status as TaskStatus)
      : 'todo';

  const priority: TaskPriority =
    typeof raw.priority === 'string' && VALID_PRIORITIES.has(raw.priority as TaskPriority)
      ? (raw.priority as TaskPriority)
      : 'medium';

  const description = typeof raw.description === 'string' ? raw.description : '';
  const dueDate =
    typeof raw.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate)
      ? raw.dueDate
      : undefined;

  const tags = Array.isArray(raw.tags)
    ? raw.tags
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  const fallbackIso = new Date().toISOString();
  const createdAt = typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : fallbackIso;
  const updatedAt = typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : createdAt;

  return {
    id,
    title,
    description,
    status,
    priority,
    dueDate,
    tags,
    createdAt,
    updatedAt,
  };
}

/**
 * Loads tasks from localStorage. Seeds starter tasks only on first visit when
 * the storage key has never been written (`null`), preserving an empty list
 * if the user intentionally deleted every task.
 */
export function loadTasks(storage: Storage = window.localStorage): Task[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createInitialSeedTasks();
      saveTasks(seeded, storage);
      return seeded;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(sanitizeTask)
      .filter((task): task is Task => task !== null)
      .sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[], storage: Storage = window.localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private browsing write errors gracefully.
  }
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
