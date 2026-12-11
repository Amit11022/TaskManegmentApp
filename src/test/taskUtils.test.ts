import { describe, expect, it, beforeEach } from 'vitest';
import { STORAGE_KEY } from '../constants/taskConfig';
import type { Task } from '../types/task';
import { loadTasks, saveTasks } from '../utils/storage';
import {
  computeTaskStats,
  DEFAULT_FILTERS,
  filterAndSortTasks,
  formatDueDate,
  getLocalDateIso,
  getOffsetLocalDateIso,
  isTaskOverdue,
} from '../utils/taskFilters';

describe('storage utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds initial tasks only when storage is uninitialized', () => {
    const firstLoad = loadTasks();
    expect(firstLoad.length).toBeGreaterThan(0);
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('preserves an intentionally empty task list', () => {
    saveTasks([]);
    const loaded = loadTasks();
    expect(loaded).toEqual([]);
  });

  it('recovers gracefully from malformed JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    expect(loadTasks()).toEqual([]);
  });
});

describe('filterAndSortTasks, computeTaskStats, and date helpers', () => {
  const sampleTasks: Task[] = [
    {
      id: '1',
      title: 'Fix login bug',
      description: 'Users cannot sign in with SSO',
      status: 'in_progress',
      priority: 'urgent',
      dueDate: '2026-12-12',
      tags: ['auth', 'security'],
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
    },
    {
      id: '2',
      title: 'Write documentation',
      description: 'Document local storage schema',
      status: 'todo',
      priority: 'low',
      dueDate: '2026-12-20',
      tags: ['docs'],
      createdAt: '2026-12-03T10:00:00.000Z',
      updatedAt: '2026-12-03T10:00:00.000Z',
    },
    {
      id: '3',
      title: 'Release v1.0',
      description: 'Tag release and publish changelog',
      status: 'done',
      priority: 'high',
      tags: ['release'],
      createdAt: '2026-12-02T10:00:00.000Z',
      updatedAt: '2026-12-04T10:00:00.000Z',
    },
  ];

  it('filters by search query across title, description, and tags (including #prefix)', () => {
    const byTag = filterAndSortTasks(sampleTasks, { ...DEFAULT_FILTERS, search: '#security' });
    expect(byTag.map((t) => t.id)).toEqual(['1']);

    const byDesc = filterAndSortTasks(sampleTasks, { ...DEFAULT_FILTERS, search: 'schema' });
    expect(byDesc.map((t) => t.id)).toEqual(['2']);
  });

  it('filters by status and priority', () => {
    const todoOnly = filterAndSortTasks(sampleTasks, { ...DEFAULT_FILTERS, status: 'todo' });
    expect(todoOnly.map((t) => t.id)).toEqual(['2']);

    const highOnly = filterAndSortTasks(sampleTasks, { ...DEFAULT_FILTERS, priority: 'high' });
    expect(highOnly.map((t) => t.id)).toEqual(['3']);
  });

  it('sorts by priority descending by default', () => {
    const sorted = filterAndSortTasks(sampleTasks, DEFAULT_FILTERS);
    expect(sorted.map((t) => t.id)).toEqual(['1', '3', '2']);
  });

  it('computes accurate summary stats', () => {
    const stats = computeTaskStats(sampleTasks);
    expect(stats).toEqual({
      total: 3,
      todo: 1,
      inProgress: 1,
      done: 1,
      urgentOrHighOpen: 1,
      completionRate: 33,
    });
  });

  it('formats relative local due dates and detects overdue open tasks', () => {
    const base = new Date(2026, 11, 11, 10, 0, 0);
    expect(formatDueDate(getLocalDateIso(base), base)).toBe('Today');
    expect(formatDueDate(getOffsetLocalDateIso(1, base), base)).toBe('Tomorrow');
    expect(formatDueDate(getOffsetLocalDateIso(-1, base), base)).toBe('Yesterday');
    expect(isTaskOverdue(sampleTasks[0], '2026-12-13')).toBe(true);
    expect(isTaskOverdue(sampleTasks[2], '2026-12-13')).toBe(false);
  });
});
