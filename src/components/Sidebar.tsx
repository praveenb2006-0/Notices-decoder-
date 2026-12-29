import {
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  CheckSquare,
  FileText,
  Home,
  LayoutDashboard,
  ScanText,
  Star,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  counts: {
    saved: number;
    important: number;
    pendingTasks: number;
    books: number;
    unreadReminders: number;
  };
}

interface NavItem {
  id: AppView;
  label: string;
  icon: typeof Home;
  count?: number;
}

export function Sidebar({
  activeView,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  counts,
}: SidebarProps) {
  const primaryItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'decode', label: 'Decode Notice', icon: ScanText },
    { id: 'reader', label: 'Reader', icon: Volume2 },
  ];

  const organizeItems: NavItem[] = [
    { id: 'saved', label: 'Saved Notices', icon: Bookmark, count: counts.saved },
    { id: 'important', label: 'Important', icon: Star, count: counts.important },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, count: counts.pendingTasks },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'books', label: 'Study Books', icon: BookOpen, count: counts.books },
  ];

  const utilityItems: NavItem[] = [
    { id: 'reminders', label: 'Reminders', icon: Bell, count: counts.unreadReminders },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'report', label: 'Project Report', icon: FileText },
  ];

  const handleSelect = (id: AppView) => {
    onNavigate(id);
    onCloseMobile();
  };

  const renderGroup = (title: string, items: NavItem[]) => (
    <div className="mb-6">
      <div className="px-3 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        {title}
      </div>
      <nav className="space-y-0.5" aria-label={title}>
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    active
                      ? 'text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-indigo-800 dark:bg-indigo-600 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
            SN
          </span>
          <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-slate-100">
            Smart Notice
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {renderGroup('Workspace', primaryItems)}
        {renderGroup('Organize', organizeItems)}
        {renderGroup('Account & Reference', utilityItems)}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
