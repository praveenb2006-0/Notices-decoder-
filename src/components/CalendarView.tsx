import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DecodedNotice, TaskItem } from '../types';
import {
  formatShortDate,
  getMonthTitle,
  getTodayKey,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/dateUtils';

interface CalendarViewProps {
  notices: DecodedNotice[];
  tasks: TaskItem[];
  initialDateKey?: string | null;
  onOpenNotice: (notice: DecodedNotice) => void;
  onToggleTask: (id: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({
  notices,
  tasks,
  initialDateKey,
  onOpenNotice,
  onToggleTask,
}: CalendarViewProps) {
  const today = getTodayKey();
  const seedKey = initialDateKey || today;
  const seedDate = parseLocalDateKey(seedKey) ?? new Date();

  const [viewYear, setViewYear] = useState(seedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(seedDate.getMonth());
  const [selectedKey, setSelectedKey] = useState(seedKey);

  // Aggregate items by YYYY-MM-DD
  const dateMap = useMemo(() => {
    const map = new Map<
      string,
      {
        noticeDates: Array<{ notice: DecodedNotice; text: string }>;
        tasks: TaskItem[];
      }
    >();

    const ensure = (key: string) => {
      if (!map.has(key)) map.set(key, { noticeDates: [], tasks: [] });
      return map.get(key)!;
    };

    for (const notice of notices) {
      for (const d of notice.dates) {
        ensure(d.date).noticeDates.push({ notice, text: d.text });
      }
    }

    for (const task of tasks) {
      if (task.dueDate) {
        ensure(task.dueDate).tasks.push(task);
      }
    }

    return map;
  }, [notices, tasks]);

  // Build calendar cells (always full weeks)
  const cells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1, 12, 0, 0, 0);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0, 12, 0, 0, 0).getDate();
    const totalSlots = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: totalSlots }, (_, idx) => {
      const dayNum = idx - startWeekday + 1;
      const dt = new Date(viewYear, viewMonth, dayNum, 12, 0, 0, 0);
      const key = toLocalDateKey(dt);
      const inCurrentMonth = dayNum >= 1 && dayNum <= daysInMonth;
      const entry = dateMap.get(key);
      return {
        key,
        day: dt.getDate(),
        inCurrentMonth,
        noticeCount: entry?.noticeDates.length ?? 0,
        taskCount: entry?.tasks.length ?? 0,
      };
    });
  }, [viewYear, viewMonth, dateMap]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedKey(today);
  };

  const selectedData = dateMap.get(selectedKey) ?? { noticeDates: [], tasks: [] };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Notice dates and task deadlines together in one local-time monthly view.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={goToday}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Today
          </button>
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="min-w-[140px] text-center font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            {getMonthTitle(viewYear, viewMonth)}
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Monthly Grid */}
        <section className="xl:col-span-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800">
            {cells.map((cell) => {
              const isToday = cell.key === today;
              const isSelected = cell.key === selectedKey;
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => {
                    setSelectedKey(cell.key);
                    const dt = parseLocalDateKey(cell.key);
                    if (dt && !cell.inCurrentMonth) {
                      setViewYear(dt.getFullYear());
                      setViewMonth(dt.getMonth());
                    }
                  }}
                  className={`min-h-[78px] sm:min-h-[92px] p-2 text-left flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/60'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono text-xs tabular-nums inline-flex items-center justify-center w-6 h-6 rounded-md ${
                        isToday
                          ? 'bg-indigo-800 dark:bg-indigo-600 text-white font-semibold'
                          : cell.inCurrentMonth
                          ? 'text-slate-800 dark:text-slate-200 font-medium'
                          : 'text-slate-400 dark:text-slate-600'
                      }`}
                    >
                      {cell.day}
                    </span>
                  </div>

                  <div className="space-y-0.5 text-[11px] font-mono tabular-nums">
                    {cell.noticeCount > 0 && (
                      <div className="text-indigo-800 dark:text-indigo-300 truncate">
                        {cell.noticeCount} {cell.noticeCount === 1 ? 'notice' : 'notices'}
                      </div>
                    )}
                    {cell.taskCount > 0 && (
                      <div className="text-amber-700 dark:text-amber-400 truncate">
                        {cell.taskCount} {cell.taskCount === 1 ? 'task' : 'tasks'}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Day Inspector */}
        <section className="xl:col-span-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {formatShortDate(selectedKey)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {selectedData.noticeDates.length} notice dates · {selectedData.tasks.length} tasks
            </p>
          </div>

          {selectedData.noticeDates.length === 0 && selectedData.tasks.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Nothing scheduled on this date.
            </p>
          ) : (
            <div className="space-y-5">
              {selectedData.noticeDates.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-indigo-800 dark:text-indigo-400 mb-2">
                    From saved notices
                  </h3>
                  <ul className="space-y-3">
                    {selectedData.noticeDates.map((item, i) => (
                      <li key={`${item.notice.id}-${i}`}>
                        <button
                          type="button"
                          onClick={() => onOpenNotice(item.notice)}
                          className="w-full text-left group"
                        >
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-indigo-800 dark:group-hover:text-indigo-400">
                            {item.notice.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.text}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedData.tasks.length > 0 && (
                <div className={selectedData.noticeDates.length > 0 ? 'pt-4 border-t border-slate-200 dark:border-slate-800' : ''}>
                  <h3 className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-2">
                    Tasks due
                  </h3>
                  <ul className="space-y-2.5">
                    {selectedData.tasks.map((task) => (
                      <li key={task.id} className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={task.isDone}
                          onChange={() => onToggleTask(task.id)}
                          className="mt-0.5 w-4 h-4 accent-indigo-800 rounded shrink-0"
                        />
                        <div className="min-w-0">
                          <p
                            className={`text-sm ${
                              task.isDone
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {task.priority} priority
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
