import type { RefObject } from 'react';
import { Columns3, List, RotateCcw, Search, X } from 'lucide-react';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants/taskConfig';
import type { TaskFilters, TaskPriority, TaskSortBy, TaskStats, ViewMode } from '../types/task';

interface FilterToolbarProps {
  filters: TaskFilters;
  stats: TaskStats;
  visibleCount: number;
  viewMode: ViewMode;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onChangeFilters: (next: TaskFilters) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onResetFilters: () => void;
}

export function FilterToolbar({
  filters,
  stats,
  visibleCount,
  viewMode,
  searchInputRef,
  onChangeFilters,
  onChangeViewMode,
  onResetFilters,
}: FilterToolbarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all';

  const statusCounts: Record<'all' | 'todo' | 'in_progress' | 'done', number> = {
    all: stats.total,
    todo: stats.todo,
    in_progress: stats.inProgress,
    done: stats.done,
  };

  return (
    <section className="toolbar-card" aria-label="Search and filter tasks">
      <div className="toolbar-row">
        <div className="search-box">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            placeholder="Search by title, description, or #tag..."
            aria-label="Search tasks"
            value={filters.search}
            onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && filters.search) {
                e.stopPropagation();
                onChangeFilters({ ...filters, search: '' });
              }
            }}
          />
          {filters.search ? (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => onChangeFilters({ ...filters, search: '' })}
            >
              <X size={14} />
            </button>
          ) : (
            <kbd className="kbd-hint search-kbd" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        <div className="toolbar-controls">
          <select
            className="control-select"
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                priority: e.target.value as 'all' | TaskPriority,
              })
            }
          >
            <option value="all">All Priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label} Priority
              </option>
            ))}
          </select>

          <select
            className="control-select"
            aria-label="Sort tasks"
            value={filters.sortBy}
            onChange={(e) =>
              onChangeFilters({ ...filters, sortBy: e.target.value as TaskSortBy })
            }
          >
            <option value="priority">Sort: Priority</option>
            <option value="dueDate">Sort: Due Date</option>
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>

          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => onChangeViewMode('list')}
              aria-pressed={viewMode === 'list'}
            >
              <List size={14} />
              List
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => onChangeViewMode('board')}
              aria-pressed={viewMode === 'board'}
            >
              <Columns3 size={14} />
              Board
            </button>
          </div>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="status-tabs" role="tablist" aria-label="Filter by status">
          <button
            type="button"
            role="tab"
            aria-selected={filters.status === 'all'}
            className={`status-tab ${filters.status === 'all' ? 'active' : ''}`}
            onClick={() => onChangeFilters({ ...filters, status: 'all' })}
          >
            All <span className="tab-count">{statusCounts.all}</span>
          </button>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={filters.status === opt.value}
              className={`status-tab ${filters.status === opt.value ? 'active' : ''}`}
              onClick={() => onChangeFilters({ ...filters, status: opt.value })}
            >
              {opt.label} <span className="tab-count">{statusCounts[opt.value]}</span>
            </button>
          ))}
        </div>

        <div className="toolbar-meta">
          <span className="results-summary">
            Showing {visibleCount} of {stats.total}
          </span>
          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost" onClick={onResetFilters}>
              <RotateCcw size={14} />
              Reset filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
