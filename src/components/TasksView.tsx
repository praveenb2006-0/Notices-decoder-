import { useMemo, useState } from 'react';
import { CheckSquare, Plus, Trash2 } from 'lucide-react';
import { DecodedNotice, TaskItem, TaskPriority } from '../types';
import { formatShortDate, getDateStatus, getTodayKey } from '../utils/dateUtils';

interface TasksViewProps {
  tasks: TaskItem[];
  notices: DecodedNotice[];
  onAddTask: (title: string, dueDate: string, priority: TaskPriority, noticeId?: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onOpenNotice: (notice: DecodedNotice) => void;
}

type TaskFilter = 'all' | 'upcoming' | 'overdue' | 'completed';

export function TasksView({
  tasks,
  notices,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onOpenNotice,
}: TasksViewProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [errorMsg, setErrorMsg] = useState('');

  const today = getTodayKey();
  const doneCount = tasks.filter((t) => t.isDone).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const list = tasks.filter((t) => {
      if (filter === 'completed') return t.isDone;
      if (filter === 'overdue') return !t.isDone && Boolean(t.dueDate && t.dueDate < today);
      if (filter === 'upcoming') return !t.isDone && (!t.dueDate || t.dueDate >= today);
      return true;
    });

    return list.sort((a, b) => {
      if (a.isDone !== b.isDone) return a.isDone ? 1 : -1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, filter, today]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) {
      setErrorMsg('Please enter a task title.');
      return;
    }
    setErrorMsg('');
    onAddTask(cleaned, dueDate, priority);
    setTitle('');
    setDueDate('');
    setPriority('Medium');
  };

  const priorityColor = (p: TaskPriority) => {
    if (p === 'High') return 'text-red-700 dark:text-red-400';
    if (p === 'Medium') return 'text-amber-700 dark:text-amber-400';
    return 'text-slate-600 dark:text-slate-400';
  };

  const counts = {
    all: tasks.length,
    upcoming: tasks.filter((t) => !t.isDone && (!t.dueDate || t.dueDate >= today)).length,
    overdue: tasks.filter((t) => !t.isDone && Boolean(t.dueDate && t.dueDate < today)).length,
    completed: doneCount,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Tasks
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Track fee payments, document submissions, and exam preparation with due dates synced to your calendar.
        </p>
      </div>

      {/* Progress & Add Form */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div>
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-800 dark:text-slate-200 font-mono tabular-nums">
              {doneCount} of {tasks.length} done
            </span>
            <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
              {pct}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-800 dark:bg-indigo-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Add a task, e.g. Pay examination fee"
            aria-label="Task title"
            className="md:col-span-6 h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="Due date"
            className="md:col-span-3 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-mono"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            aria-label="Task priority"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <button
            type="submit"
            className="md:col-span-1 h-10 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="md:sr-only">Add task</span>
          </button>
        </form>
        {errorMsg && (
          <p className="text-sm text-red-700 dark:text-red-400" role="alert">
            {errorMsg}
          </p>
        )}
      </section>

      {/* Filters */}
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        {(['all', 'upcoming', 'overdue', 'completed'] as TaskFilter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
              filter === f
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {f} <span className="ml-1 font-mono tabular-nums opacity-70">{counts[f]}</span>
          </button>
        ))}
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <CheckSquare className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No tasks match this filter.
          </p>
        </section>
      ) : (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {filteredTasks.map((task) => {
            const linkedNotice = task.noticeId
              ? notices.find((n) => n.id === task.noticeId)
              : undefined;
            const dateInfo = task.dueDate ? getDateStatus(task.dueDate) : null;
            const overdue = !task.isDone && dateInfo?.kind === 'overdue';

            return (
              <div
                key={task.id}
                className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <input
                    type="checkbox"
                    checked={task.isDone}
                    onChange={() => onToggleTask(task.id)}
                    aria-label={`Mark "${task.title}" as ${task.isDone ? 'incomplete' : 'complete'}`}
                    className="mt-1 w-4 h-4 accent-indigo-800 rounded shrink-0"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        task.isDone
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className={`font-medium ${priorityColor(task.priority)}`}>
                        {task.priority} priority
                      </span>
                      {task.dueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono tabular-nums ${
                              overdue ? 'text-red-700 dark:text-red-400 font-medium' : ''
                            }`}
                          >
                            {formatShortDate(task.dueDate)}
                            {overdue ? ' (Overdue)' : dateInfo?.kind === 'today' ? ' (Today)' : ''}
                          </span>
                        </>
                      )}
                      {linkedNotice && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => onOpenNotice(linkedNotice)}
                            className="text-indigo-800 dark:text-indigo-400 hover:underline truncate max-w-[200px]"
                          >
                            {linkedNotice.category} notice
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label="Delete task"
                  title="Delete task"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/50 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
