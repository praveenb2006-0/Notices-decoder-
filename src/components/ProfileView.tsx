import { useRef, useState } from 'react';
import { Download, LogOut, Moon, RotateCcw, Sun, Upload, User } from 'lucide-react';
import { DecodedNotice, LocalAccountRecord, StudyBook, TaskItem, UserProfile } from '../types';
import { LANGUAGES } from '../utils/sampleData';
import {
  exportWorkspaceJSON,
  hashPassword,
  LIMITS,
  loadLocalAccounts,
  saveLocalAccounts,
} from '../utils/storage';

interface ProfileViewProps {
  profile: UserProfile;
  notices: DecodedNotice[];
  tasks: TaskItem[];
  books: StudyBook[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onResetDemo: () => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function ProfileView({
  profile,
  notices,
  tasks,
  books,
  onUpdateProfile,
  onResetDemo,
  onToast,
}: ProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState<UserProfile['role']>(profile.role);
  const [lang, setLang] = useState(profile.lang);
  const [speechRate, setSpeechRate] = useState(profile.speechRate);

  // Local account auth panel (mirrors report FR1/FR2 & Section 8.4 validation)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const photoRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned || cleaned.length > 80) {
      onToast('Name is required and must be 80 characters or fewer.', 'error');
      return;
    }
    onUpdateProfile({ name: cleaned, role, lang, speechRate });
    onToast('Profile preferences saved', 'success');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onToast('Only a valid image file is accepted for your photograph.', 'error');
      return;
    }
    if (file.size > LIMITS.maxPhotoBytes) {
      onToast('Image is too large. Choose a photo under 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ photo: reader.result });
        onToast('Profile photograph updated', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const email = authEmail.trim().toLowerCase();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (authMode === 'signup') {
      const cleanedName = authName.trim();
      if (!cleanedName || cleanedName.length > 80) {
        setAuthError('Name is required, up to 80 characters.');
        return;
      }
      if (!emailOk) {
        setAuthError('A valid e-mail format is required.');
        return;
      }
      if (authPassword.length < 6) {
        setAuthError('Password must be at least 6 characters.');
        return;
      }
      const accounts = loadLocalAccounts();
      if (accounts.some((a) => a.email === email)) {
        setAuthError('This e-mail already has an account.');
        return;
      }
      const passwordHash = await hashPassword(authPassword);
      const record: LocalAccountRecord = {
        id: `acct-${Date.now()}`,
        name: cleanedName,
        email,
        passwordHash,
        role: 'Student',
        createdAt: new Date().toISOString(),
      };
      saveLocalAccounts([...accounts, record]);
      onUpdateProfile({ name: record.name, email: record.email, role: record.role, isGuest: false });
      setName(record.name);
      setRole(record.role);
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
      onToast('Local account created and signed in', 'success');
    } else {
      if (!emailOk) {
        setAuthError('A valid e-mail format is required.');
        return;
      }
      const accounts = loadLocalAccounts();
      const user = accounts.find((a) => a.email === email);
      if (!user) {
        setAuthError('No account found for this e-mail.');
        return;
      }
      const hash = await hashPassword(authPassword);
      if (hash !== user.passwordHash) {
        setAuthError('Wrong password for this e-mail.');
        return;
      }
      onUpdateProfile({ name: user.name, email: user.email, role: user.role, isGuest: false });
      setName(user.name);
      setRole(user.role);
      setAuthPassword('');
      onToast(`Signed in as ${user.name}`, 'success');
    }
  };

  const handleSignOutGuest = () => {
    onUpdateProfile({
      name: 'Guest Student',
      email: 'guest@local.browser',
      role: 'Guest',
      isGuest: true,
    });
    setName('Guest Student');
    setRole('Guest');
    onToast('Switched to Guest mode', 'info');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Profile & Preferences
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your display name, photograph, language, theme, and local browser backup.
        </p>
      </div>

      {/* Preferences Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-200 dark:border-slate-800">
          {profile.photo ? (
            <img
              src={profile.photo}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
              <User className="w-7 h-7 text-slate-400" />
            </div>
          )}

          <div className="space-y-1.5">
            <div className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {profile.name}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {profile.email} · {profile.isGuest ? 'Guest session' : 'Local account'}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <input
                ref={photoRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload photo
              </button>
              {profile.photo && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateProfile({ photo: undefined });
                    onToast('Photo removed', 'info');
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Display name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Role
            </span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserProfile['role'])}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="Guest">Guest</option>
              <option value="Student">Student</option>
              <option value="Parent">Parent</option>
              <option value="Staff">Staff</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Preferred voice & dictation language
            </span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Appearance
            </span>
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onUpdateProfile({ theme: 'light' })}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  profile.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => onUpdateProfile({ theme: 'dark' })}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  profile.theme === 'dark'
                    ? 'bg-slate-700 text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                Dark
              </button>
            </div>
          </div>
        </div>

        <label className="block space-y-1.5 max-w-sm">
          <span className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>Default read-aloud speed</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {speechRate.toFixed(1)}x
            </span>
          </span>
          <input
            type="range"
            min={0.7}
            max={1.5}
            step={0.1}
            value={speechRate}
            onChange={(e) => setSpeechRate(Number(e.target.value))}
            className="w-full accent-indigo-800 dark:accent-indigo-500"
          />
        </label>

        <div className="pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium whitespace-nowrap"
          >
            Save preferences
          </button>
        </div>
      </form>

      {/* Local Account Panel */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Local account (browser preview mode)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Passwords are stored locally using SHA-256 hashing with the validation rules from Chapter 8.4.
            </p>
          </div>
          {!profile.isGuest && (
            <button
              type="button"
              onClick={handleSignOutGuest}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Switch to Guest
            </button>
          )}
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup');
              setAuthError('');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              authMode === 'signup'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Create account
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setAuthError('');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              authMode === 'login'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign in
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
          {authMode === 'signup' && (
            <input
              type="text"
              value={authName}
              onChange={(e) => setAuthName(e.target.value)}
              placeholder="Full name"
              className="h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          )}
          <input
            type="email"
            value={authEmail}
            onChange={(e) => setAuthEmail(e.target.value)}
            placeholder="Email address"
            className="h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          />
          <input
            type="password"
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
            placeholder="Password (min 6 chars)"
            className="h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          />
          <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 text-white text-sm font-medium whitespace-nowrap"
            >
              {authMode === 'signup' ? 'Register local account' : 'Sign in'}
            </button>
            {authError && (
              <p className="text-sm text-red-700 dark:text-red-400" role="alert">
                {authError}
              </p>
            )}
          </div>
        </form>
      </section>

      {/* Data Backup & Reset */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Browser data management
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              exportWorkspaceJSON({ profile, notices, tasks, books });
              onToast('Backup JSON downloaded', 'success');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Export JSON backup
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to sample data
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-sm font-medium whitespace-nowrap"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
