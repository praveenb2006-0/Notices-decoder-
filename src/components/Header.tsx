import { Bell, Menu, Moon, Search, Sun } from 'lucide-react';
import { AppView, UserProfile } from '../types';

interface HeaderProps {
  activeView: AppView;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenMobileMenu: () => void;
  onNavigate: (view: AppView) => void;
  unreadReminders: number;
  profile: UserProfile;
  onToggleTheme: () => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  home: 'Home',
  dashboard: 'Dashboard',
  decode: 'Decode Notice',
  reader: 'Reader',
  books: 'Study Books',
  saved: 'Saved Notices',
  important: 'Important Notices',
  tasks: 'Tasks',
  calendar: 'Calendar',
  reminders: 'Reminders',
  profile: 'Profile',
  report: 'Project Report',
};

export function Header({
  activeView,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenMobileMenu,
  onNavigate,
  unreadReminders,
  profile,
  onToggleTheme,
}: HeaderProps) {
  const initials = (profile.name || 'G')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
      {/* Left: Mobile menu + breadcrumb title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
            Workspace
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <span className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
            {VIEW_TITLES[activeView]}
          </span>
        </div>
      </div>

      {/* Center: Global search input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearchSubmit();
        }}
        className="hidden md:flex items-center flex-1 max-w-md"
      >
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search saved notices..."
            aria-label="Search saved notices"
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-indigo-600 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 transition-colors"
          />
        </div>
      </form>

      {/* Right: Functional controls */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={profile.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={profile.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          {profile.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          aria-label={`Reminders (${unreadReminders} unread)`}
          title="Reminders"
          className="relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <Bell className="w-4 h-4" />
          {unreadReminders > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-800 dark:bg-indigo-500 text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
              {unreadReminders > 9 ? '9+' : unreadReminders}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label="Open profile settings"
          className="ml-1 flex items-center gap-2 h-9 pl-1 pr-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {profile.photo ? (
            <img
              src={profile.photo}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-md object-cover shrink-0"
            />
          ) : (
            <span className="w-7 h-7 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center shrink-0">
              {initials}
            </span>
          )}
          <span className="hidden sm:inline text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
            {profile.name}
          </span>
        </button>
      </div>
    </header>
  );
}
