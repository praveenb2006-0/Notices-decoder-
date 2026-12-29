import { ArrowRight, BookOpen, Calendar, ScanText, Star, Volume2 } from 'lucide-react';
import { AppView, DecodedNotice, StudyBook, TaskItem, UserProfile } from '../types';
import { formatShortDate, getDateStatus } from '../utils/dateUtils';

interface HomeViewProps {
  profile: UserProfile;
  notices: DecodedNotice[];
  tasks: TaskItem[];
  books: StudyBook[];
  decodedCount: number;
  onNavigate: (view: AppView) => void;
  onOpenNotice: (notice: DecodedNotice) => void;
}

export function HomeView({
  profile,
  notices,
  tasks,
  books,
  decodedCount,
  onNavigate,
  onOpenNotice,
}: HomeViewProps) {
  const firstName = profile.name.split(/\s+/)[0] || 'Student';
  const importantCount = notices.filter((n) => n.isImportant).length;
  const pendingTasks = tasks.filter((t) => !t.isDone);

  // Upcoming dates across saved notices
  const upcomingNoticeDates = notices
    .flatMap((notice) =>
      notice.dates.map((d) => ({
        notice,
        date: d.date,
        text: d.text,
        status: getDateStatus(d.date),
      }))
    )
    .filter((item) => item.status.diff >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const recentNotices = [...notices]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  const stats = [
    { label: 'Notices decoded', value: decodedCount, view: 'decode' as AppView },
    { label: 'Saved notices', value: notices.length, view: 'saved' as AppView },
    { label: 'Upcoming deadlines', value: upcomingNoticeDates.length, view: 'calendar' as AppView },
    { label: 'Important', value: importantCount, view: 'important' as AppView },
    { label: 'Study books', value: books.length, view: 'books' as AppView },
    { label: 'Pending tasks', value: pendingTasks.length, view: 'tasks' as AppView },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Turn long college circulars and exam notices into clear dates, fees, documents, and to-dos.
        </p>
      </div>

      {/* Single dominant focal anchor */}
      <section className="rounded-xl bg-indigo-900 dark:bg-indigo-950 border border-indigo-800 dark:border-indigo-900 p-6 sm:p-8 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-balance">
              Got a confusing notice to read?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-indigo-100/90 leading-relaxed">
              Type, paste, dictate by voice, or upload a PDF, image, or text file. The rule-based engine pulls out deadlines, amounts, required documents, and action items instantly inside your browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('decode')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-indigo-950 hover:bg-indigo-50 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ScanText className="w-4 h-4" />
              Decode a notice
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reader')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-800/80 hover:bg-indigo-800 border border-indigo-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              Open reader
            </button>
          </div>
        </div>
      </section>

      {/* Clean single-level 6-column KPI strip */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 divide-x-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        {stats.map((stat, idx) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onNavigate(stat.view)}
            className={`p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
              idx >= 2 ? 'lg:border-t-0' : ''
            }`}
          >
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {stat.value}
            </div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {stat.label}
            </div>
          </button>
        ))}
      </section>

      {/* Two balanced columns: Upcoming Deadlines & Recent Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Upcoming deadlines
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              Calendar <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {upcomingNoticeDates.length === 0 ? (
            <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
              <Calendar className="w-6 h-6 text-slate-400 mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No upcoming dates found in saved notices.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('decode')}
                className="mt-3 text-sm font-medium text-indigo-800 dark:text-indigo-400 hover:underline"
              >
                Decode a notice with dates
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 flex-1">
              {upcomingNoticeDates.map((item, idx) => (
                <li key={`${item.notice.id}-${item.date}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => onOpenNotice(item.notice)}
                    className="w-full px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-1">
                        {item.notice.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                        {item.text}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {formatShortDate(item.date)}
                      </div>
                      <div className="text-xs text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        {item.status.label}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent notices
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('saved')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {recentNotices.length === 0 ? (
            <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
              <BookOpen className="w-6 h-6 text-slate-400 mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Your saved notices will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 flex-1">
              {recentNotices.map((notice) => (
                <li key={notice.id}>
                  <button
                    type="button"
                    onClick={() => onOpenNotice(notice)}
                    className="w-full px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-1">
                        {notice.title}
                      </p>
                      {notice.isImportant && (
                        <Star
                          className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 fill-amber-500/30"
                          aria-label="Important notice"
                        />
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{notice.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{notice.dates.length} dates</span>
                      {notice.amounts.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{notice.amounts[0]}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{notice.actions.length} actions</span>
                    </div>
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
