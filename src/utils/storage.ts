import { DecodedNotice, LocalAccountRecord, StudyBook, TaskItem, UserProfile } from '../types';

export const LIMITS = {
  maxNotices: 500,
  maxTasks: 500,
  maxBooks: 15,
  maxBookChars: 200000,
  maxPhotoBytes: 1_500_000,
};

const KEYS = {
  profile: 'snd_profile_v1',
  notices: 'snd_notices_v1',
  tasks: 'snd_tasks_v1',
  books: 'snd_books_v1',
  readReminders: 'snd_read_reminders_v1',
  accounts: 'snd_local_accounts_v1',
  decodedCount: 'snd_decoded_count_v1',
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota full or disabled; fail silently without crashing UI.
  }
}

export function hasSavedWorkspace(): boolean {
  try {
    return window.localStorage.getItem(KEYS.notices) !== null;
  } catch {
    return false;
  }
}

export function loadProfile(fallback: UserProfile): UserProfile {
  return { ...fallback, ...readJSON<Partial<UserProfile>>(KEYS.profile, {}) };
}

export function saveProfile(profile: UserProfile): void {
  writeJSON(KEYS.profile, profile);
}

export function loadNotices(): DecodedNotice[] {
  return readJSON<DecodedNotice[]>(KEYS.notices, []);
}

export function saveNotices(notices: DecodedNotice[]): void {
  writeJSON(KEYS.notices, notices.slice(0, LIMITS.maxNotices));
}

export function loadTasks(): TaskItem[] {
  return readJSON<TaskItem[]>(KEYS.tasks, []);
}

export function saveTasks(tasks: TaskItem[]): void {
  writeJSON(KEYS.tasks, tasks.slice(0, LIMITS.maxTasks));
}

export function loadBooks(): StudyBook[] {
  return readJSON<StudyBook[]>(KEYS.books, []);
}

export function saveBooks(books: StudyBook[]): void {
  writeJSON(KEYS.books, books.slice(0, LIMITS.maxBooks));
}

export function loadReadReminders(): string[] {
  return readJSON<string[]>(KEYS.readReminders, []);
}

export function saveReadReminders(ids: string[]): void {
  writeJSON(KEYS.readReminders, ids);
}

export function loadDecodedCount(): number {
  return readJSON<number>(KEYS.decodedCount, 3);
}

export function saveDecodedCount(count: number): void {
  writeJSON(KEYS.decodedCount, count);
}

export function loadLocalAccounts(): LocalAccountRecord[] {
  return readJSON<LocalAccountRecord[]>(KEYS.accounts, []);
}

export function saveLocalAccounts(accounts: LocalAccountRecord[]): void {
  writeJSON(KEYS.accounts, accounts);
}

export async function hashPassword(plain: string): Promise<string> {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(plain);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash for environments lacking SubtleCrypto
  let h = 2166136261;
  for (let i = 0; i < plain.length; i++) {
    h ^= plain.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function exportWorkspaceJSON(data: {
  profile: UserProfile;
  notices: DecodedNotice[];
  tasks: TaskItem[];
  books: StudyBook[];
}): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `smart-notice-decoder-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
