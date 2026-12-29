import { useCallback, useEffect, useMemo, useState } from 'react';
import { BooksView } from './components/BooksView';
import { CalendarView } from './components/CalendarView';
import { DashboardView } from './components/DashboardView';
import { DecodeView } from './components/DecodeView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { NoticesListView } from './components/NoticesListView';
import { ProfileView } from './components/ProfileView';
import { ReaderView } from './components/ReaderView';
import { ReminderEntry, RemindersView } from './components/RemindersView';
import { ReportHelpView } from './components/ReportHelpView';
import { Sidebar } from './components/Sidebar';
import { TasksView } from './components/TasksView';
import {
  AppView,
  DecodedNotice,
  StudyBook,
  TaskItem,
  TaskPriority,
  ToastMessage,
  UserProfile,
} from './types';
import { daysBetweenKeys, getTodayKey } from './utils/dateUtils';
import { createInitialSeedData, PROJECT_METADATA } from './utils/sampleData';
import {
  hasSavedWorkspace,
  loadBooks,
  loadDecodedCount,
  loadNotices,
  loadProfile,
  loadReadReminders,
  loadTasks,
  saveBooks,
  saveDecodedCount,
  saveNotices,
  saveProfile,
  saveReadReminders,
  saveTasks,
} from './utils/storage';

function initWorkspace() {
  const seed = createInitialSeedData();
  if (!hasSavedWorkspace()) {
    saveProfile(seed.profile);
    saveNotices(seed.notices);
    saveTasks(seed.tasks);
    saveBooks(seed.books);
    saveDecodedCount(seed.notices.length);
    return {
      profile: seed.profile,
      notices: seed.notices,
      tasks: seed.tasks,
      books: seed.books,
      readReminders: [] as string[],
      decodedCount: seed.notices.length,
    };
  }
  return {
    profile: loadProfile(seed.profile),
    notices: loadNotices(),
    tasks: loadTasks(),
    books: loadBooks(),
    readReminders: loadReadReminders(),
    decodedCount: loadDecodedCount(),
  };
}

export default function App() {
  const [initial] = useState(initWorkspace);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [notices, setNotices] = useState<DecodedNotice[]>(initial.notices);
  const [tasks, setTasks] = useState<TaskItem[]>(initial.tasks);
  const [books, setBooks] = useState<StudyBook[]>(initial.books);
  const [readReminderIds, setReadReminderIds] = useState<string[]>(initial.readReminders);
  const [decodedCount, setDecodedCount] = useState<number>(initial.decodedCount);

  const [currentNotice, setCurrentNotice] = useState<DecodedNotice | null>(
    initial.notices[0] ?? null
  );
  const [calendarDateKey, setCalendarDateKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [profile.theme]);

  // Persist to localStorage
  useEffect(() => saveProfile(profile), [profile]);
  useEffect(() => saveNotices(notices), [notices]);
  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveBooks(books), [books]);
  useEffect(() => saveReadReminders(readReminderIds), [readReminderIds]);
  useEffect(() => saveDecodedCount(decodedCount), [decodedCount]);

  // Escape closes mobile drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToast({ id, text, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 2800);
    },
    []
  );

  const savedIds = useMemo(() => new Set(notices.map((n) => n.id)), [notices]);
  const readReminderSet = useMemo(() => new Set(readReminderIds), [readReminderIds]);

  // Build reminders list (next 14 days notice dates + overdue/upcoming pending tasks)
  const reminders = useMemo<ReminderEntry[]>(() => {
    const today = getTodayKey();
    const list: ReminderEntry[] = [];

    for (const notice of notices) {
      for (const d of notice.dates) {
        const diff = daysBetweenKeys(today, d.date);
        if (diff >= 0 && diff <= 14) {
          list.push({
            id: `rem-n-${notice.id}-${d.date}`,
            kind: 'notice',
            title: notice.title,
            detail: d.text,
            date: d.date,
            statusLabel: diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : `In ${diff} days`,
            isUrgent: diff <= 2,
            notice,
          });
        }
      }
    }

    for (const task of tasks) {
      if (task.isDone || !task.dueDate) continue;
      const diff = daysBetweenKeys(today, task.dueDate);
      if (diff <= 14) {
        list.push({
          id: `rem-t-${task.id}`,
          kind: 'task',
          title: task.title,
          detail: `${task.priority} priority task`,
          date: task.dueDate,
          statusLabel:
            diff < 0
              ? `Overdue ${Math.abs(diff)}d`
              : diff === 0
              ? 'Due today'
              : diff === 1
              ? 'Due tomorrow'
              : `In ${diff} days`,
          isUrgent: diff <= 1,
          task,
        });
      }
    }

    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [notices, tasks]);

  const unreadReminders = useMemo(
    () => reminders.filter((r) => !readReminderSet.has(r.id)).length,
    [reminders, readReminderSet]
  );

  // Handlers
  const handleDecoded = useCallback((notice: DecodedNotice) => {
    setCurrentNotice(notice);
    setDecodedCount((c) => c + 1);
  }, []);

  const handleSaveNotice = useCallback(
    (notice: DecodedNotice) => {
      setNotices((prev) => {
        if (prev.some((n) => n.id === notice.id)) return prev;
        return [notice, ...prev];
      });
      setCurrentNotice(notice);
      showToast('Notice saved to your browser', 'success');
    },
    [showToast]
  );

  const handleToggleImportant = useCallback((id: string) => {
    setNotices((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isImportant: !n.isImportant } : n))
    );
    setCurrentNotice((prev) =>
      prev && prev.id === id ? { ...prev, isImportant: !prev.isImportant } : prev
    );
  }, []);

  const handleDeleteNotice = useCallback(
    (id: string) => {
      setNotices((prev) => prev.filter((n) => n.id !== id));
      setCurrentNotice((prev) => (prev && prev.id === id ? null : prev));
      showToast('Notice deleted', 'info');
    },
    [showToast]
  );

  const handleAddTask = useCallback(
    (title: string, dueDate: string, priority: TaskPriority, noticeId?: string) => {
      const next: TaskItem = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        dueDate,
        priority,
        isDone: false,
        noticeId,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [next, ...prev]);
    },
    []
  );

  const handleToggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, isDone: !t.isDone } : t)));
  }, []);

  const handleDeleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast('Task removed', 'info');
    },
    [showToast]
  );

  const handleAddBook = useCallback((book: StudyBook) => {
    setBooks((prev) => [book, ...prev]);
  }, []);

  const handleDeleteBook = useCallback(
    (id: string) => {
      setBooks((prev) => prev.filter((b) => b.id !== id));
      showToast('Study chapter deleted', 'info');
    },
    [showToast]
  );

  const handleUpdateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setProfile((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const handleOpenNotice = useCallback((notice: DecodedNotice) => {
    setCurrentNotice(notice);
    setActiveView('decode');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenReader = useCallback((notice: DecodedNotice) => {
    setCurrentNotice(notice);
    setActiveView('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCalendarDate = useCallback((dateKey: string) => {
    setCalendarDateKey(dateKey);
    setActiveView('calendar');
  }, []);

  const handleResetDemo = useCallback(() => {
    const seed = createInitialSeedData();
    setProfile((prev) => ({ ...seed.profile, theme: prev.theme }));
    setNotices(seed.notices);
    setTasks(seed.tasks);
    setBooks(seed.books);
    setReadReminderIds([]);
    setDecodedCount(seed.notices.length);
    setCurrentNotice(seed.notices[0] ?? null);
    showToast('Workspace reset to sample data', 'success');
  }, [showToast]);

  const counts = {
    saved: notices.length,
    important: notices.filter((n) => n.isImportant).length,
    pendingTasks: tasks.filter((t) => !t.isDone).length,
    books: books.length,
    unreadReminders,
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        counts={counts}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeView={activeView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => setActiveView('saved')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveView}
          unreadReminders={unreadReminders}
          profile={profile}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeView === 'home' && (
            <HomeView
              profile={profile}
              notices={notices}
              tasks={tasks}
              books={books}
              decodedCount={decodedCount}
              onNavigate={setActiveView}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              profile={profile}
              notices={notices}
              tasks={tasks}
              books={books}
              onNavigate={setActiveView}
              onOpenNotice={handleOpenNotice}
              onOpenCalendarDate={handleOpenCalendarDate}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeView === 'decode' && (
            <DecodeView
              currentNotice={currentNotice}
              savedIds={savedIds}
              preferredLang={profile.lang}
              onDecoded={handleDecoded}
              onSaveNotice={handleSaveNotice}
              onToggleImportant={handleToggleImportant}
              onAddTask={handleAddTask}
              onOpenReader={handleOpenReader}
              onToast={showToast}
            />
          )}

          {activeView === 'reader' && (
            <ReaderView
              notices={notices}
              activeNotice={currentNotice}
              preferredLang={profile.lang}
              speechRate={profile.speechRate}
              onUpdateRate={(rate) => handleUpdateProfile({ speechRate: rate })}
              onToast={showToast}
            />
          )}

          {(activeView === 'saved' || activeView === 'important') && (
            <NoticesListView
              mode={activeView}
              notices={notices}
              globalSearch={searchQuery}
              onOpenNotice={handleOpenNotice}
              onReadNotice={handleOpenReader}
              onToggleImportant={handleToggleImportant}
              onDeleteNotice={handleDeleteNotice}
              onGoDecode={() => setActiveView('decode')}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              tasks={tasks}
              notices={notices}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {activeView === 'calendar' && (
            <CalendarView
              notices={notices}
              tasks={tasks}
              initialDateKey={calendarDateKey}
              onOpenNotice={handleOpenNotice}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeView === 'books' && (
            <BooksView
              books={books}
              onAddBook={handleAddBook}
              onDeleteBook={handleDeleteBook}
              onToast={showToast}
            />
          )}

          {activeView === 'reminders' && (
            <RemindersView
              reminders={reminders}
              readIds={readReminderSet}
              onMarkRead={(id) =>
                setReadReminderIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
              }
              onMarkAllRead={() => setReadReminderIds(reminders.map((r) => r.id))}
              onOpenNotice={handleOpenNotice}
              onGoTasks={() => setActiveView('tasks')}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              profile={profile}
              notices={notices}
              tasks={tasks}
              books={books}
              onUpdateProfile={handleUpdateProfile}
              onResetDemo={handleResetDemo}
              onToast={showToast}
            />
          )}

          {activeView === 'report' && <ReportHelpView />}
        </main>

        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400 no-print">
          <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              Smart Notice Decoder · {PROJECT_METADATA.author} ({PROJECT_METADATA.usn}) · {PROJECT_METADATA.university}
            </span>
            <button
              type="button"
              onClick={() => setActiveView('report')}
              className="text-left sm:text-right text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              Project report & documentation
            </button>
          </div>
        </footer>
      </div>

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium border transition-opacity ${
            toast.tone === 'error'
              ? 'bg-red-700 border-red-800 text-white'
              : toast.tone === 'success'
              ? 'bg-slate-900 border-slate-800 text-white dark:bg-slate-100 dark:border-slate-200 dark:text-slate-900'
              : 'bg-white border-slate-300 text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
