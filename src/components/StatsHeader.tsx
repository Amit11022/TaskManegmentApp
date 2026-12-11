import { CheckSquare, Moon, Plus, Sun, Trash2 } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import type { TaskStatus, TaskStats } from '../types/task';

interface StatsHeaderProps {
  stats: TaskStats;
  activeStatus: 'all' | TaskStatus;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectStatus: (status: 'all' | TaskStatus) => void;
  onNewTask: () => void;
  onClearCompleted: () => void;
}

export function StatsHeader({
  stats,
  activeStatus,
  theme,
  onToggleTheme,
  onSelectStatus,
  onNewTask,
  onClearCompleted,
}: StatsHeaderProps) {
  return (
    <>
      <header className="app-header">
        <div className="brand-group">
          <div className="brand-icon" aria-hidden="true">
            <CheckSquare size={21} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">TaskFlow</h1>
              {stats.urgentOrHighOpen > 0 && (
                <span className="urgent-chip">
                  {stats.urgentOrHighOpen} high/urgent open
                </span>
              )}
            </div>
            <p className="brand-subtitle">
              <span className="storage-dot" aria-hidden="true" />
              Synced automatically to Local Storage
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-icon"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {stats.done > 0 && (
            <button type="button" className="btn btn-ghost" onClick={onClearCompleted}>
              <Trash2 size={15} />
              Clear completed ({stats.done})
            </button>
          )}

          <button type="button" className="btn btn-primary" onClick={onNewTask}>
            <Plus size={16} />
            New Task
            <kbd className="kbd-hint" aria-hidden="true">
              N
            </kbd>
          </button>
        </div>
      </header>

      <section className="stats-grid" aria-label="Task summary">
        <button
          type="button"
          className={`stat-card ${activeStatus === 'all' ? 'active' : ''}`}
          onClick={() => onSelectStatus('all')}
        >
          <span className="stat-label">Total Tasks</span>
          <div className="stat-value-row">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-hint">{stats.completionRate}% done</span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
          </div>
        </button>

        <button
          type="button"
          className={`stat-card ${activeStatus === 'todo' ? 'active' : ''}`}
          onClick={() => onSelectStatus('todo')}
        >
          <span className="stat-label">To Do</span>
          <div className="stat-value-row">
            <span className="stat-value">{stats.todo}</span>
            <span className="stat-hint">Queued</span>
          </div>
        </button>

        <button
          type="button"
          className={`stat-card ${activeStatus === 'in_progress' ? 'active' : ''}`}
          onClick={() => onSelectStatus('in_progress')}
        >
          <span className="stat-label">In Progress</span>
          <div className="stat-value-row">
            <span className="stat-value">{stats.inProgress}</span>
            <span className="stat-hint">Active now</span>
          </div>
        </button>

        <button
          type="button"
          className={`stat-card ${activeStatus === 'done' ? 'active' : ''}`}
          onClick={() => onSelectStatus('done')}
        >
          <span className="stat-label">Completed</span>
          <div className="stat-value-row">
            <span className="stat-value">{stats.done}</span>
            <span className="stat-hint">Finished</span>
          </div>
        </button>
      </section>
    </>
  );
}
