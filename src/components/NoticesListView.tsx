import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search, Star, Trash2, Volume2 } from 'lucide-react';
import { DecodedNotice, NoticeCategory } from '../types';
import { formatShortDate } from '../utils/dateUtils';

interface NoticesListViewProps {
  mode: 'saved' | 'important';
  notices: DecodedNotice[];
  globalSearch: string;
  onOpenNotice: (notice: DecodedNotice) => void;
  onReadNotice: (notice: DecodedNotice) => void;
  onToggleImportant: (id: string) => void;
  onDeleteNotice: (id: string) => void;
  onGoDecode: () => void;
}

const CATEGORIES: Array<'All' | NoticeCategory> = [
  'All',
  'Examinations',
  'Fees',
  'Events',
  'Admissions',
  'Academics',
  'General',
];

export function NoticesListView({
  mode,
  notices,
  globalSearch,
  onOpenNotice,
  onReadNotice,
  onToggleImportant,
  onDeleteNotice,
  onGoDecode,
}: NoticesListViewProps) {
  const [localQuery, setLocalQuery] = useState(globalSearch);
  const [category, setCategory] = useState<'All' | NoticeCategory>('All');

  const query = (localQuery || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return notices
      .filter((n) => (mode === 'important' ? n.isImportant : true))
      .filter((n) => (category === 'All' ? true : n.category === category))
      .filter((n) => {
        if (!query) return true;
        return (
          n.title.toLowerCase().includes(query) ||
          n.summary.toLowerCase().includes(query) ||
          n.category.toLowerCase().includes(query) ||
          n.noticeText.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [notices, mode, category, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {mode === 'important' ? 'Important Notices' : 'Saved Notices'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {mode === 'important'
              ? 'High-priority circulars and notices you flagged for quick access.'
              : 'All decoded notices stored in your browser with their original text and extracted dates.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoDecode}
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium whitespace-nowrap shrink-0"
        >
          Decode new notice
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 overflow-x-auto border border-slate-200 dark:border-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Filter by title or keyword..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Notices list */}
      {filtered.length === 0 ? (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          {mode === 'important' ? (
            <Star className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          ) : (
            <Bookmark className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          )}
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {mode === 'important' ? 'No important notices yet' : 'No matching notices found'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
            {mode === 'important'
              ? 'Flag a saved notice with the star icon to keep it pinned here.'
              : 'Try adjusting your category filter or decode a new notice.'}
          </p>
        </section>
      ) : (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {filtered.map((notice) => (
            <article
              key={notice.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-indigo-800 dark:text-indigo-400">
                    {notice.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {notice.dates.length} {notice.dates.length === 1 ? 'date' : 'dates'}
                  </span>
                  {notice.amounts.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{notice.amounts.join(', ')}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Saved {formatShortDate(notice.createdAt.slice(0, 10))}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenNotice(notice)}
                  className="mt-1 text-left font-display text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-800 dark:hover:text-indigo-400 transition-colors"
                >
                  {notice.title}
                </button>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {notice.summary}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenNotice(notice)}
                  title="Open decoded view"
                  aria-label="Open decoded view"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => onReadNotice(notice)}
                  title="Read aloud"
                  aria-label="Read aloud"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleImportant(notice.id)}
                  title={notice.isImportant ? 'Unmark important' : 'Mark important'}
                  aria-label={notice.isImportant ? 'Unmark important' : 'Mark important'}
                  className={`p-2 rounded-lg transition-colors ${
                    notice.isImportant
                      ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/60'
                      : 'text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <Star className={`w-4 h-4 ${notice.isImportant ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteNotice(notice.id)}
                  title="Delete notice"
                  aria-label="Delete notice"
                  className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
