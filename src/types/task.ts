export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskSortBy = 'priority' | 'newest' | 'oldest' | 'dueDate' | 'title';

export type ViewMode = 'list' | 'board';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskDraft {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  tags: string[];
}

export interface TaskFilters {
  search: string;
  status: 'all' | TaskStatus;
  priority: 'all' | TaskPriority;
  sortBy: TaskSortBy;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  urgentOrHighOpen: number;
  completionRate: number;
}
