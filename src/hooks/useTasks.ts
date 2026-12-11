import { useCallback, useEffect, useState } from 'react';
import { createInitialSeedTasks } from '../constants/taskConfig';
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../types/task';
import { generateTaskId, loadTasks, saveTasks } from '../utils/storage';

export interface UndoRecord {
  label: string;
  tasks: Task[];
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [undoRecord, setUndoRecord] = useState<UndoRecord | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const addTask = useCallback((draft: TaskDraft): Task => {
    const now = new Date().toISOString();
    const newTask: Task = {
      id: generateTaskId(),
      title: draft.title.trim(),
      description: draft.description.trim(),
      status: draft.status,
      priority: draft.priority,
      dueDate: draft.dueDate || undefined,
      tags: draft.tags.map((t) => t.trim()).filter(Boolean),
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<TaskDraft>) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        return {
          ...task,
          ...updates,
          title: updates.title !== undefined ? updates.title.trim() : task.title,
          description:
            updates.description !== undefined ? updates.description.trim() : task.description,
          dueDate: updates.dueDate !== undefined ? updates.dueDate || undefined : task.dueDate,
          tags:
            updates.tags !== undefined
              ? updates.tags.map((t) => t.trim()).filter(Boolean)
              : task.tags,
          updatedAt: now,
        };
      }),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const target = prev.find((task) => task.id === id);
      if (target) {
        setUndoRecord({
          label: `Deleted "${target.title}"`,
          tasks: [target],
        });
      }
      return prev.filter((task) => task.id !== id);
    });
  }, []);

  const clearCompleted = useCallback(() => {
    setTasks((prev) => {
      const completed = prev.filter((task) => task.status === 'done');
      if (completed.length > 0) {
        setUndoRecord({
          label: `Cleared ${completed.length} completed ${
            completed.length === 1 ? 'task' : 'tasks'
          }`,
          tasks: completed,
        });
      }
      return prev.filter((task) => task.status !== 'done');
    });
  }, []);

  const undoDelete = useCallback(() => {
    if (!undoRecord) return;
    const restored = undoRecord.tasks;
    setUndoRecord(null);
    setTasks((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const toRestore = restored.filter((t) => !existingIds.has(t.id));
      return [...toRestore, ...prev];
    });
  }, [undoRecord]);

  const dismissUndo = useCallback(() => {
    setUndoRecord(null);
  }, []);

  const changeStatus = useCallback((id: string, status: TaskStatus) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id && task.status !== status ? { ...task, status, updatedAt: now } : task,
      ),
    );
  }, []);

  const changePriority = useCallback((id: string, priority: TaskPriority) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id && task.priority !== priority ? { ...task, priority, updatedAt: now } : task,
      ),
    );
  }, []);

  const loadSampleTasks = useCallback(() => {
    setTasks(createInitialSeedTasks());
    setUndoRecord(null);
  }, []);

  return {
    tasks,
    undoRecord,
    addTask,
    updateTask,
    deleteTask,
    undoDelete,
    dismissUndo,
    changeStatus,
    changePriority,
    clearCompleted,
    loadSampleTasks,
  };
}
