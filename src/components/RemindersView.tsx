import { Bell, Check, CheckCheck } from 'lucide-react';
import { DecodedNotice, TaskItem } from '../types';
import { formatShortDate } from '../utils/dateUtils';

export interface ReminderEntry {
  id: string;
  kind: 'notice' | 'task';
  title: string;
  detail: string;
  date: string;
  statusLabel: string;
  isUrgent: boolean;
  notice?: DecodedNotice;
  task?: TaskItem;
}

interface RemindersViewProps {
  reminders: ReminderEntry[];
  readIds: Set<string>;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenNotice: (notice: DecodedNotice) => void;
  onGoTasks: () => void;
}

export function RemindersView({
  reminders,
  readIds,
  onMarkRead,
  onMarkAllRead,
  onOpenNotice,
  onGoTasks,
}: RemindersViewProps) {
  const unreadCount = reminders.filter((r) => !readIds.has(r.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Reminders
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Upcoming deadlines and overdue items gathered from your saved notices and pending tasks.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      {reminders.length === 0 ? (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <Bell className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            You&apos;re all caught up
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            No upcoming notice deadlines or overdue tasks in the next 14 days.
          </p>
        </section>
      ) : (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {reminders.map((item) => {
            const isRead = readIds.has(item.id);
            return (
              <div
                key={item.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isRead
                    ? 'opacity-70'
                    : 'bg-indigo-50/30 dark:bg-indigo-950/20'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      {item.kind === 'notice' ? 'Notice deadline' : 'Task due'}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      {formatShortDate(item.date)}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span
                      className={
                        item.isUrgent
                          ? 'text-red-700 dark:text-red-400 font-medium'
                          : 'text-emerald-700 dark:text-emerald-400 font-medium'
                      }
                    >
                      {item.statusLabel}
                    </span>
                    {!isRead && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-semibold text-indigo-800 dark:text-indigo-400">
                          Unread
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onMarkRead(item.id);
                      if (item.notice) onOpenNotice(item.notice);
                      else onGoTasks();
                    }}
                    className="mt-1 text-left font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-800 dark:hover:text-indigo-400"
                  >
                    {item.title}
                  </button>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-1">
                    {item.detail}
                  </p>
                </div>

                {!isRead && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
