import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MaterialIcon } from '../components/MaterialIcon';
import { useAuth } from '../context/AuthContext';
import {
  createTask,
  deleteTask,
  getTasks,
  normalizeTasks,
  updateTask,
  type Task,
  type TaskInput,
} from '../services/api';

type FilterKey = 'status' | 'priority' | 'category';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const EMPTY_FORM: TaskInput = {
  title: '',
  description: '',
  category: '',
  priority: 'medium',
  status: 'pending',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [openFilter, setOpenFilter] = useState<FilterKey | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickTitle, setQuickTitle] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskInput>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [knownCategories, setKnownCategories] = useState<string[]>([]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks();
      const nextTasks = normalizeTasks(data);
      setTasks(nextTasks);
      setKnownCategories((prev) => {
        const merged = new Set(prev);
        nextTasks.forEach((task) => {
          if (task.category) merged.add(task.category);
        });
        return Array.from(merged).sort();
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      if (statusFilter && task.status !== statusFilter) return false;
      if (priorityFilter && task.priority !== priorityFilter) return false;
      if (categoryFilter && task.category.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
      if (!query) return true;
      return (
        task.title.toLowerCase().includes(query) ||
        (task.description ?? '').toLowerCase().includes(query) ||
        task.category.toLowerCase().includes(query)
      );
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter, categoryFilter]);

  const categoryOptions = useMemo(
    () => [
      { value: '', label: 'All categories' },
      ...knownCategories.map((category) => ({ value: category, label: category })),
    ],
    [knownCategories],
  );

  const hasActiveFilters = Boolean(
    statusFilter || priorityFilter || categoryFilter || searchQuery.trim(),
  );

  function openCreateModal(initialTitle = '') {
    setEditingTask(null);
    setForm({ ...EMPTY_FORM, title: initialTitle });
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      status: task.status,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingTask(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmitTask(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editingTask) {
        const result = await updateTask(editingTask._id, form);
        setTasks((prev) => prev.map((task) => (task._id === editingTask._id ? result.task : task)));
      } else {
        const result = await createTask(form);
        setTasks((prev) => [result.task, ...prev]);
        setQuickTitle('');
      }
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task');
    }
  }

  function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    openCreateModal(title);
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function toggleFilter(key: FilterKey) {
    setOpenFilter((current) => (current === key ? null : key));
  }

  function clearFilters() {
    setStatusFilter('');
    setPriorityFilter('');
    setCategoryFilter('');
    setSearchQuery('');
    setOpenFilter(null);
  }

  return (
    <div className="bg-background text-on-surface min-h-screen">
      <header className="fixed top-0 left-0 w-full bg-surface-container-lowest dark:bg-inverse-surface border-b border-outline-variant dark:border-outline flex items-center justify-between px-margin-mobile h-16 z-40">
        <div className="flex items-center gap-md">
          <button
            type="button"
            className="p-2 hover:bg-surface-container-high dark:hover:bg-surface-variant transition-colors rounded-full active:scale-95 duration-150"
          >
            <MaterialIcon name="menu" className="text-primary dark:text-inverse-primary" />
          </button>
          <h1 className="font-display text-display text-primary dark:text-inverse-primary">
            TaskFlow
          </h1>
        </div>
        <div className="flex items-center gap-sm">
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="p-2 hover:bg-surface-container-high dark:hover:bg-surface-variant transition-colors rounded-full active:scale-95 duration-150"
          >
            <MaterialIcon name="add" className="text-primary dark:text-inverse-primary" />
          </button>
        </div>
      </header>

      <div className="flex pt-16 min-h-screen">
        <aside className="hidden md:flex flex-col h-[calc(100vh-64px)] p-md w-[280px] bg-surface-container-lowest dark:bg-inverse-surface border-r border-outline-variant dark:border-outline fixed left-0 top-16 z-30">
          <nav className="flex flex-col gap-xs flex-grow mt-md">
            <span className="flex items-center gap-md px-md py-sm text-primary dark:text-inverse-primary bg-secondary-container dark:bg-secondary-fixed-dim rounded-lg font-semibold">
              <MaterialIcon name="dashboard" />
              <span className="font-body-md text-body-md">Dashboard</span>
            </span>
          </nav>

          <div className="mt-auto border-t border-outline-variant pt-md">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-md px-md py-sm text-on-surface-variant dark:text-surface-variant hover:bg-surface-container transition-all active:opacity-80"
            >
              <MaterialIcon name="logout" />
              <span className="font-body-md text-body-md">Logout</span>
            </button>
          </div>
        </aside>

        <main className="flex-grow md:ml-[280px] p-margin-mobile md:p-margin-desktop bg-background">
          <div className="max-w-[1200px] mx-auto">
            {error && (
              <div className="mb-md p-sm bg-error-container text-on-error-container rounded-lg flex items-center gap-sm">
                <MaterialIcon name="error" className="text-[18px]" />
                <span className="font-label-md text-label-md">{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-md mb-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-md">
                <div className="relative flex-grow max-w-2xl">
                  <MaterialIcon
                    name="search"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                  />
                  <input
                    className="w-full pl-12 pr-4 py-3 bg-surface-container-lowest border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-body-md"
                    placeholder="Search tasks..."
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-sm flex-wrap pb-2 md:pb-0 relative z-30">
                  <FilterDropdown
                    label={statusFilter ? `Status: ${formatFilterLabel(statusFilter, STATUS_OPTIONS)}` : 'Status'}
                    icon="filter_list"
                    active={Boolean(statusFilter)}
                    open={openFilter === 'status'}
                    onToggle={() => toggleFilter('status')}
                    onClose={() => setOpenFilter(null)}
                    options={STATUS_OPTIONS}
                    value={statusFilter}
                    onSelect={(value) => {
                      setStatusFilter(value);
                      setOpenFilter(null);
                    }}
                  />
                  <FilterDropdown
                    label={priorityFilter ? `Priority: ${formatFilterLabel(priorityFilter, PRIORITY_OPTIONS)}` : 'Priority'}
                    icon="priority_high"
                    active={Boolean(priorityFilter)}
                    open={openFilter === 'priority'}
                    onToggle={() => toggleFilter('priority')}
                    onClose={() => setOpenFilter(null)}
                    options={PRIORITY_OPTIONS}
                    value={priorityFilter}
                    onSelect={(value) => {
                      setPriorityFilter(value);
                      setOpenFilter(null);
                    }}
                  />
                  <FilterDropdown
                    label={categoryFilter ? `Category: ${categoryFilter}` : 'Category'}
                    icon="category"
                    active={Boolean(categoryFilter)}
                    open={openFilter === 'category'}
                    onToggle={() => toggleFilter('category')}
                    onClose={() => setOpenFilter(null)}
                    options={categoryOptions}
                    value={categoryFilter}
                    onSelect={(value) => {
                      setCategoryFilter(value);
                      setOpenFilter(null);
                    }}
                  />
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="px-md py-2 text-label-md text-primary hover:underline whitespace-nowrap"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <form
              onSubmit={handleQuickAdd}
              className="mb-xl bg-surface-container-lowest border border-outline-variant p-md rounded-xl shadow-sm flex items-center gap-md"
            >
              <div className="flex-grow">
                <input
                  className="w-full border-none focus:ring-0 text-body-lg placeholder:text-on-surface-variant/50 bg-transparent outline-none"
                  placeholder="Add a new task..."
                  type="text"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="bg-primary text-on-primary px-lg py-sm rounded-lg font-semibold flex items-center gap-xs hover:bg-on-primary-fixed-variant transition-all active:scale-95"
              >
                <MaterialIcon name="add" />
                <span>Add Task</span>
              </button>
            </form>

            <div className="space-y-md">
              <div className="flex items-center justify-between px-xs">
                <h2 className="font-headline-md text-headline-md text-on-surface">Active Tasks</h2>
                <span className="text-label-md text-on-surface-variant">
                  {filteredTasks.length} Tasks
                </span>
              </div>

              {loading && tasks.length === 0 ? (
                <div className="flex justify-center py-24">
                  <MaterialIcon name="progress_activity" className="animate-spin text-primary text-[40px]" />
                </div>
              ) : filteredTasks.length > 0 ? (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-md">
                  {filteredTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={() => openEditModal(task)}
                      onDelete={() => handleDelete(task._id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mb-md">
                    <MaterialIcon name="task" className="text-outline text-[40px]" />
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    {hasActiveFilters ? 'No tasks match your filters.' : 'No tasks yet.'}
                  </h3>
                  <p className="text-body-md text-on-surface-variant mt-2">
                    {hasActiveFilters
                      ? 'Try adjusting your search or filters.'
                      : 'Create one to get started and boost your productivity!'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <button
        type="button"
        onClick={() => openCreateModal()}
        className="md:hidden fixed bottom-20 right-6 w-14 h-14 bg-primary text-on-primary rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-transform z-50"
      >
        <MaterialIcon name="add" className="text-[28px]" />
      </button>

      {modalOpen && (
        <TaskModal
          form={form}
          editing={Boolean(editingTask)}
          submitting={submitting}
          onChange={setForm}
          onClose={closeModal}
          onSubmit={handleSubmitTask}
        />
      )}
    </div>
  );
}

function formatFilterLabel(value: string, options: { value: string; label: string }[]) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function FilterDropdown({
  label,
  icon,
  active,
  open,
  onToggle,
  onClose,
  options,
  value,
  onSelect,
}: {
  label: string;
  icon: string;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  options: { value: string; label: string }[];
  value: string;
  onSelect: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open, onClose]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={`flex items-center gap-xs px-md py-2 border rounded-full text-label-md hover:bg-surface-container transition-colors whitespace-nowrap ${
          active
            ? 'bg-secondary-container border-primary text-primary'
            : 'bg-surface-container-lowest border-outline-variant'
        }`}
      >
        <MaterialIcon name={icon} className="text-[18px]" />
        {label}
        <MaterialIcon name={open ? 'expand_less' : 'expand_more'} className="text-[18px]" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 min-w-[200px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg z-50 py-xs">
          {options.map((option) => (
            <button
              key={option.value || 'all'}
              type="button"
              onClick={() => onSelect(option.value)}
              className={`w-full text-left px-md py-sm text-body-md hover:bg-surface-container transition-colors ${
                value === option.value ? 'text-primary font-semibold' : 'text-on-surface'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TaskModal({
  form,
  editing,
  submitting,
  onChange,
  onClose,
  onSubmit,
}: {
  form: TaskInput;
  editing: boolean;
  submitting: boolean;
  onChange: (form: TaskInput) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-md bg-black/40">
      <div className="w-full max-w-[480px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-xl">
        <div className="flex items-center justify-between mb-lg">
          <h2 className="font-headline-md text-headline-md text-on-surface">
            {editing ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-surface-container rounded-full text-on-surface-variant"
          >
            <MaterialIcon name="close" />
          </button>
        </div>

        <form className="space-y-md" onSubmit={onSubmit}>
          <label className="block space-y-xs">
            <span className="text-label-md text-on-surface-variant">Title</span>
            <input
              required
              minLength={3}
              className="w-full px-md py-sm bg-surface-container-lowest border border-outline-variant rounded-lg outline-none focus:ring-2 focus:ring-primary"
              value={form.title}
              onChange={(e) => onChange({ ...form, title: e.target.value })}
            />
          </label>

          <label className="block space-y-xs">
            <span className="text-label-md text-on-surface-variant">Description</span>
            <textarea
              rows={3}
              className="w-full px-md py-sm bg-surface-container-lowest border border-outline-variant rounded-lg outline-none focus:ring-2 focus:ring-primary resize-none"
              value={form.description ?? ''}
              onChange={(e) => onChange({ ...form, description: e.target.value })}
            />
          </label>

          <label className="block space-y-xs">
            <span className="text-label-md text-on-surface-variant">Category</span>
            <input
              required
              minLength={2}
              className="w-full px-md py-sm bg-surface-container-lowest border border-outline-variant rounded-lg outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g. Work, Personal"
              value={form.category}
              onChange={(e) => onChange({ ...form, category: e.target.value })}
            />
          </label>

          <div className="grid grid-cols-2 gap-md">
            <label className="block space-y-xs">
              <span className="text-label-md text-on-surface-variant">Priority</span>
              <select
                className="w-full px-md py-sm bg-surface-container-lowest border border-outline-variant rounded-lg outline-none focus:ring-2 focus:ring-primary"
                value={form.priority ?? 'medium'}
                onChange={(e) => onChange({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="block space-y-xs">
              <span className="text-label-md text-on-surface-variant">Status</span>
              <select
                className="w-full px-md py-sm bg-surface-container-lowest border border-outline-variant rounded-lg outline-none focus:ring-2 focus:ring-primary"
                value={form.status ?? 'pending'}
                onChange={(e) => onChange({ ...form, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
          </div>

          <div className="flex gap-sm pt-sm">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-sm border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-sm bg-primary text-on-primary rounded-lg font-semibold hover:bg-on-primary-fixed-variant transition-colors disabled:opacity-70"
            >
              {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const priorityStyles = {
    high: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
    medium: 'bg-surface-container-high text-on-surface-variant',
    low: 'bg-surface-container-low text-on-surface-variant',
  };

  const statusStyles = {
    pending: 'bg-error-container text-on-error-container',
    'in-progress': 'bg-secondary-container text-on-secondary-container',
    completed: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  };

  const statusLabel =
    task.status === 'in-progress' ? 'in progress' : task.status;

  return (
    <div className="task-card group bg-surface-container-lowest border border-outline-variant p-md rounded-xl hover:border-primary transition-all duration-200 flex flex-col gap-md relative hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h3 className="font-body-lg text-body-lg font-bold text-on-surface">{task.title}</h3>
          <p className="text-body-md text-on-surface-variant line-clamp-2">
            {task.description || 'No description'}
          </p>
        </div>
        <div className="action-buttons flex items-center gap-sm opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={onEdit}
            className="p-2 hover:bg-surface-container rounded-lg text-on-surface-variant"
          >
            <MaterialIcon name="edit" className="text-[20px]" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-2 hover:bg-error-container text-error rounded-lg"
          >
            <MaterialIcon name="delete" className="text-[20px]" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-sm">
        <span
          className={`px-sm py-0.5 rounded-full text-label-sm uppercase ${
            priorityStyles[task.priority as keyof typeof priorityStyles] ??
            'bg-surface-container-high text-on-surface-variant'
          }`}
        >
          {task.priority}
        </span>
        <span
          className={`px-sm py-0.5 rounded-full text-label-sm uppercase ${
            statusStyles[task.status as keyof typeof statusStyles] ??
            'bg-surface-container-high text-on-surface-variant'
          }`}
        >
          {statusLabel}
        </span>
        <span className="px-sm py-0.5 rounded-full bg-surface-container text-on-surface-variant text-label-sm uppercase">
          {task.category}
        </span>
      </div>

      <div className="flex items-center justify-between pt-md border-t border-outline-variant">
        <div className="flex items-center gap-xs text-on-surface-variant">
          <MaterialIcon name="calendar_today" />
          <span>{new Date(task.createdAt || Date.now()).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}
