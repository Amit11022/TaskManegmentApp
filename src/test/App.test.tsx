import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { STORAGE_KEY } from '../constants/taskConfig';

describe('Task Management App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  });

  it('adds, edits, updates status/priority, searches, filters, and deletes tasks with persistence', () => {
    const { unmount } = render(<App />);

    // 1. Add task via Quick Add
    const quickInput = screen.getByLabelText('Quick add task title');
    fireEvent.change(quickInput, { target: { value: 'Build search bar' } });
    fireEvent.change(screen.getByLabelText('Quick add priority'), { target: { value: 'high' } });
    fireEvent.submit(quickInput.closest('form')!);

    expect(screen.getByText('Build search bar')).toBeInTheDocument();

    // 2. Add task via Full Modal (with tags)
    fireEvent.click(screen.getByRole('button', { name: /new task/i }));
    fireEvent.change(screen.getByLabelText(/title \*/i), {
      target: { value: 'Deploy production build' },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'Verify local storage migration' },
    });
    fireEvent.change(screen.getByLabelText(/tags/i), {
      target: { value: 'release, infra' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Urgent' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(screen.getByText('Deploy production build')).toBeInTheDocument();
    expect(screen.getByText('Verify local storage migration')).toBeInTheDocument();

    // 3. Change status & priority inline
    fireEvent.change(screen.getByLabelText('Status for Build search bar'), {
      target: { value: 'in_progress' },
    });
    fireEvent.change(screen.getByLabelText('Priority for Build search bar'), {
      target: { value: 'low' },
    });

    // 4. Filter by clicking a tag chip
    fireEvent.click(screen.getByRole('button', { name: '#release' }));
    expect(screen.getByText('Deploy production build')).toBeInTheDocument();
    expect(screen.queryByText('Build search bar')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    fireEvent.click(screen.getByRole('tab', { name: /in progress/i }));
    expect(screen.getByText('Build search bar')).toBeInTheDocument();
    expect(screen.queryByText('Deploy production build')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));

    // 5. Edit task
    fireEvent.click(screen.getByLabelText('Edit Build search bar'));
    const modal = screen.getByRole('dialog');
    const titleField = within(modal).getByLabelText(/title \*/i);
    fireEvent.change(titleField, { target: { value: 'Build instant search bar' } });
    fireEvent.click(within(modal).getByRole('button', { name: 'Save Changes' }));

    expect(screen.getByText('Build instant search bar')).toBeInTheDocument();

    // 6. Persistence across remount
    unmount();
    render(<App />);
    expect(screen.getByText('Build instant search bar')).toBeInTheDocument();
    expect(screen.getByText('Deploy production build')).toBeInTheDocument();

    // 7. Delete and Undo
    fireEvent.click(screen.getByLabelText('Delete Deploy production build'));
    expect(screen.queryByText('Deploy production build')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Deploy production build')).toBeInTheDocument();
  });

  it('supports theme toggling, quick-add expansion, keyboard shortcuts, and clear completed undo', () => {
    render(<App />);

    // Theme toggle
    fireEvent.click(screen.getByLabelText('Switch to dark theme'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(window.localStorage.getItem('taskflow.theme.v1')).toBe('dark');

    // Quick add prefill expansion
    fireEvent.change(screen.getByLabelText('Quick add task title'), {
      target: { value: 'Draft release notes' },
    });
    fireEvent.click(screen.getByLabelText('Add with full details'));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByLabelText(/title \*/i)).toHaveValue('Draft release notes');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create Task' }));

    // Mark done and clear completed with undo
    fireEvent.click(screen.getByLabelText('Mark "Draft release notes" as done'));
    fireEvent.click(screen.getByRole('button', { name: /clear completed/i }));
    expect(screen.queryByText('Draft release notes')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Draft release notes')).toBeInTheDocument();

    // Global keyboard shortcut 'n' opens modal
    fireEvent.keyDown(window, { key: 'n' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('supports switching between List and Board views and dragging tasks across columns', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('Quick add task title'), {
      target: { value: 'Kanban card' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    fireEvent.click(screen.getByRole('button', { name: /board/i }));
    expect(screen.getByLabelText('Task board')).toBeInTheDocument();

    const todoCol = screen.getByLabelText('To Do column');
    const inProgressCol = screen.getByLabelText('In Progress column');
    expect(within(todoCol).getByText('Kanban card')).toBeInTheDocument();

    const card = within(todoCol).getByText('Kanban card').closest('article')!;
    const dataTransfer = {
      data: {} as Record<string, string>,
      setData(key: string, val: string) {
        this.data[key] = val;
      },
      getData(key: string) {
        return this.data[key] ?? '';
      },
      effectAllowed: 'move',
      dropEffect: 'move',
    };

    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(inProgressCol, { dataTransfer });
    fireEvent.drop(inProgressCol, { dataTransfer });

    expect(within(inProgressCol).getByText('Kanban card')).toBeInTheDocument();
    expect(within(todoCol).queryByText('Kanban card')).not.toBeInTheDocument();
  });

  it('validates empty modal title, closes on Escape, filters by priority & stat cards, and loads sample tasks', () => {
    render(<App />);

    // Empty state can load sample tasks
    fireEvent.click(screen.getByRole('button', { name: /load sample tasks/i }));
    expect(screen.getByText('Finalize Q4 product roadmap priorities')).toBeInTheDocument();

    // Filter by Urgent priority dropdown
    fireEvent.change(screen.getByLabelText('Filter by priority'), {
      target: { value: 'urgent' },
    });
    expect(screen.getByText('Finalize Q4 product roadmap priorities')).toBeInTheDocument();
    expect(screen.queryByText('Refresh weekly sprint metrics summary')).not.toBeInTheDocument();

    // Reset filters and click Completed stat card
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    const summary = screen.getByLabelText('Task summary');
    fireEvent.click(within(summary).getByRole('button', { name: /completed/i }));
    expect(screen.getByText('Configure Local Storage persistence layer')).toBeInTheDocument();
    expect(screen.queryByText('Refresh weekly sprint metrics summary')).not.toBeInTheDocument();

    // Click Total Tasks stat card to restore all
    fireEvent.click(within(summary).getByRole('button', { name: /total tasks/i }));
    expect(screen.getByText('Refresh weekly sprint metrics summary')).toBeInTheDocument();

    // Modal validation & Escape close
    fireEvent.click(screen.getByRole('button', { name: /new task/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    expect(screen.getByText('Please enter a task title.')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
