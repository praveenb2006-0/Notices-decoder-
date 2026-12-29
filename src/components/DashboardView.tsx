import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { AppView, DecodedNotice, StudyBook, TaskItem, UserProfile } from '../types';
import {
  addDaysToKey,
  formatLongDate,
  formatShortDate,
  getDayShortName,
  getTodayKey,
  parseLocalDateKey,
} from '../utils/dateUtils';

interface DashboardViewProps {
  profile: UserProfile;
  notices: DecodedNotice[];
  tasks: TaskItem[];
  books: StudyBook[];
  onNavigate: (view: AppView) => void;
  onOpenNotice: (notice: DecodedNotice) => void;
  onOpenCalendarDate: (dateKey: string) => void;
  onToggleTask: (id: string) => void;
}

export function DashboardView({
  profile,
  notices,
  tasks,
  books,
  onNavigate,
  onOpenNotice,
  onOpenCalendarDate,
  onToggleTask,
}: DashboardViewProps) {
  const today = getTodayKey();
  const firstName = profile.name.split(/\s+/)[0] || 'Student';
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const importantCount = notices.filter((n) => n.isImportant).length;
  const pendingTasks = tasks.filter((t) => !t.isDone);
  const doneTasks = tasks.filter((t) => t.isDone);
  const overdueTasks = pendingTasks.filter((t) => t.dueDate && t.dueDate < today);
  const todayTasks = pendingTasks.filter((t) => t.dueDate === today);
  const focusTasks = [...overdueTasks, ...todayTasks].slice(0, 5);
  const totalQuestions = books.reduce((sum, b) => sum + b.analysis.questions.length, 0);

  const highCount = pendingTasks.filter((t) => t.priority === 'High').length;
  const mediumCount = pendingTasks.filter((t) => t.priority === 'Medium').length;
  const lowCount = pendingTasks.filter((t) => t.priority === 'Low').length;
  const completionPct = tasks.length > 0 ? Math.round((doneTasks.length / tasks.length) * 100) : 0;

  // Next 7 days strip
  const next7Days = Array.from({ length: 7 }, (_, i) => {
    const key = addDaysToKey(today, i);
    const dt = parseLocalDateKey(key);
    const taskCount = pendingTasks.filter((t) => t.dueDate === key).length;
    const noticeCount = notices.reduce(
      (acc, n) => acc + n.dates.filter((d) => d.date === key).length,
      0
    );
    return {
      key,
      dayLabel: getDayShortName(key),
      dateNum: dt ? dt.getDate() : '',
      isToday: i === 0,
      total: taskCount + noticeCount,
      taskCount,
      noticeCount,
    };
  });

  // Upcoming notice deadlines
  const upcomingDeadlines = notices
    .flatMap((notice) =>
      notice.dates
        .filter((d) => d.date >= today)
        .map((d) => ({ notice, date: d.date, text: d.text }))
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  const summaryMetrics = [
    { label: 'Saved notices', value: notices.length, view: 'saved' as AppView },
    { label: 'Important', value: importantCount, view: 'important' as AppView },
    { label: 'Pending tasks', value: pendingTasks.length, view: 'tasks' as AppView },
    {
      label: 'Overdue',
      value: overdueTasks.length,
      view: 'tasks' as AppView,
      alert: overdueTasks.length > 0,
    },
    { label: 'Study books', value: books.length, view: 'books' as AppView },
    { label: 'Questions ready', value: totalQuestions, view: 'books' as AppView },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {greeting}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {formatLongDate(today)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('decode')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          Decode new notice
        </button>
      </div>

      {/* 6-metric strip */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        {summaryMetrics.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => onNavigate(m.view)}
            className="p-4 sm:p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div
              className={`font-mono text-2xl font-semibold tabular-nums ${
                m.alert
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {m.value}
            </div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">{m.label}</div>
          </button>
        ))}
      </section>

      {/* Next 7 days strip */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Next 7 days
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
          >
            Open calendar <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {next7Days.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => onOpenCalendarDate(d.key)}
              className={`py-3 px-1 sm:px-2 rounded-lg border text-center transition-colors ${
                d.isToday
                  ? 'bg-indigo-800 dark:bg-indigo-600 border-indigo-800 dark:border-indigo-500 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500'
              }`}
            >
              <div
                className={`text-[11px] font-medium ${
                  d.isToday ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {d.dayLabel}
              </div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                {d.dateNum}
              </div>
              <div
                className={`mt-1 text-[11px] font-mono tabular-nums ${
                  d.isToday
                    ? 'text-indigo-100'
                    : d.total > 0
                    ? 'text-indigo-700 dark:text-indigo-400 font-medium'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {d.total > 0 ? `${d.total} due` : '—'}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Bottom 3 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Today's focus */}
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Today&apos;s focus
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              All tasks
            </button>
          </div>
          {focusTasks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Nothing overdue or due today.
              </p>
            </div>
          ) : (
            <ul className="space-y-3 flex-1">
              {focusTasks.map((task) => {
                const isOverdue = Boolean(task.dueDate && task.dueDate < today);
                return (
                  <li key={task.id} className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={task.isDone}
                      onChange={() => onToggleTask(task.id)}
                      className="mt-1 w-4 h-4 accent-indigo-800 rounded"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className={isOverdue ? 'text-red-700 dark:text-red-400 font-medium' : ''}>
                          {isOverdue ? 'Overdue' : 'Due today'}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{task.priority} priority</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Task progress */}
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Task progress
            </h2>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-mono text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {completionPct}%
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                {doneTasks.length} of {tasks.length} done
              </span>
            </div>
            <div
              className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={completionPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-indigo-800 dark:bg-indigo-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <dl className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600 dark:text-slate-400">High priority pending</dt>
              <dd className="font-mono font-semibold text-red-700 dark:text-red-400 tabular-nums">
                {highCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Medium priority pending</dt>
              <dd className="font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                {mediumCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Low priority pending</dt>
              <dd className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                {lowCount}
              </dd>
            </div>
          </dl>
        </section>

        {/* Upcoming deadlines */}
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Upcoming deadlines
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('saved')}
              className="text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              Notices
            </button>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
              <Clock className="w-6 h-6 text-slate-400 mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Decode and save a notice with dates to see upcoming deadlines here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 flex-1">
              {upcomingDeadlines.map((d, i) => (
                <li key={`${d.notice.id}-${d.date}-${i}`} className="py-2.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => onOpenNotice(d.notice)}
                    className="w-full text-left hover:opacity-80 transition-opacity"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-indigo-800 dark:text-indigo-400">
                        {d.notice.category}
                      </span>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatShortDate(d.date)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-800 dark:text-slate-200 line-clamp-1">
                      {d.text}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
