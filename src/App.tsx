import { useEffect, useMemo, useRef, useState } from 'react';
import { Inbox, Sparkles, X } from 'lucide-react';
import { FilterToolbar } from './components/FilterToolbar';
import { QuickAddBar } from './components/QuickAddBar';
import { StatsHeader } from './components/StatsHeader';
import { TaskBoard } from './components/TaskBoard';
import { TaskCard } from './components/TaskCard';
import { TaskModal } from './components/TaskModal';
import { useTasks } from './hooks/useTasks';
import { useTheme } from './hooks/useTheme';
import type { Task, TaskDraft, TaskFilters, TaskStatus, ViewMode } from './types/task';
import { computeTaskStats, DEFAULT_FILTERS, filterAndSortTasks } from './utils/taskFilters';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function App() {
  const {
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
  } = useTasks();

  const { theme, toggleTheme } = useTheme();

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalPrefill, setModalPrefill] = useState<Partial<TaskDraft> | undefined>(undefined);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<TaskStatus>('todo');

  const searchInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);
  const visibleTasks = useMemo(() => filterAndSortTasks(tasks, filters), [tasks, filters]);

  useEffect(() => {
    if (!undoRecord) return;
    const timer = window.setTimeout(() => {
      dismissUndo();
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [undoRecord, dismissUndo]);

  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if (modalOpen || isEditableElement(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openCreateModal('todo');
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [modalOpen]);

  function openCreateModal(defaultStatus: TaskStatus = 'todo', prefill?: Partial<TaskDraft>) {
    setEditingTask(null);
    setModalPrefill(prefill);
    setModalDefaultStatus(defaultStatus);
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setModalPrefill(undefined);
    setModalDefaultStatus(task.status);
    setModalOpen(true);
  }

  function handleSaveTask(draft: TaskDraft) {
    if (editingTask) {
      updateTask(editingTask.id, draft);
    } else {
      addTask(draft);
    }
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  function handleTagClick(tag: string) {
    setFilters((prev) => ({
      ...prev,
      search: prev.search.toLowerCase() === `#${tag}`.toLowerCase() ? '' : `#${tag}`,
    }));
  }

  const hasFiltersApplied =
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all';

  return (
    <div className="app-shell">
      <StatsHeader
        stats={stats}
        activeStatus={filters.status}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectStatus={(status) => setFilters((prev) => ({ ...prev, status }))}
        onNewTask={() => openCreateModal('todo')}
        onClearCompleted={clearCompleted}
      />

      <QuickAddBar
        onAdd={addTask}
        onExpandDetails={(prefill) => openCreateModal(prefill.status ?? 'todo', prefill)}
      />

      <FilterToolbar
        filters={filters}
        stats={stats}
        visibleCount={visibleTasks.length}
        viewMode={viewMode}
        searchInputRef={searchInputRef}
        onChangeFilters={setFilters}
        onChangeViewMode={setViewMode}
        onResetFilters={handleResetFilters}
      />

      <main>
        {visibleTasks.length === 0 ? (
          <div className="empty-state">
            <Inbox size={34} color="#94a3b8" aria-hidden="true" />
            <h3>{tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}</h3>
            <p>
              {tasks.length === 0
                ? 'Add your first task using the quick bar above or click New Task.'
                : 'Try adjusting your search query, status tab, or priority filter.'}
            </p>
            <div className="empty-actions">
              {hasFiltersApplied ? (
                <button type="button" className="btn" onClick={handleResetFilters}>
                  Reset filters
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openCreateModal('todo')}
                  >
                    Create your first task
                  </button>
                  <button type="button" className="btn" onClick={loadSampleTasks}>
                    <Sparkles size={15} />
                    Load sample tasks
                  </button>
                </>
              )}
            </div>
          </div>
        ) : viewMode === 'list' ? (
          <div className="task-list" aria-label="Task list">
            {visibleTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={openEditModal}
                onDelete={deleteTask}
                onChangeStatus={changeStatus}
                onChangePriority={changePriority}
                onTagClick={handleTagClick}
              />
            ))}
          </div>
        ) : (
          <TaskBoard
            tasks={visibleTasks}
            onEdit={openEditModal}
            onDelete={deleteTask}
            onChangeStatus={changeStatus}
            onChangePriority={changePriority}
            onAddInColumn={(status) => openCreateModal(status)}
            onTagClick={handleTagClick}
          />
        )}
      </main>

      <footer className="shortcut-footer" aria-label="Keyboard shortcuts">
        <span>
          <kbd className="kbd-hint">N</kbd> New task
        </span>
        <span>
          <kbd className="kbd-hint">/</kbd> Search
        </span>
        <span>
          <kbd className="kbd-hint">Esc</kbd> Close modal / clear search
        </span>
      </footer>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        prefill={modalPrefill}
        defaultStatus={modalDefaultStatus}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
      />

      {undoRecord && (
        <div className="toast" role="status" aria-live="polite">
          <span>{undoRecord.label}</span>
          <button type="button" className="toast-undo" onClick={undoDelete}>
            Undo
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            style={{ color: '#94a3b8' }}
            aria-label="Dismiss notification"
            onClick={dismissUndo}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
