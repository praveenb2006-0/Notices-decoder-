export type NoticeCategory =
  | 'Examinations'
  | 'Fees'
  | 'Events'
  | 'Admissions'
  | 'Academics'
  | 'General';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type AppView =
  | 'home'
  | 'dashboard'
  | 'decode'
  | 'reader'
  | 'books'
  | 'saved'
  | 'important'
  | 'tasks'
  | 'calendar'
  | 'reminders'
  | 'profile'
  | 'report';

export interface ExtractedDate {
  /** Timezone-safe local ISO date string: YYYY-MM-DD */
  date: string;
  /** Original raw date text matched in sentence */
  raw: string;
  /** Full sentence containing this date */
  text: string;
}

export interface DecodedNotice {
  id: string;
  title: string;
  category: NoticeCategory;
  summary: string;
  noticeText: string;
  keyPoints: string[];
  dates: ExtractedDate[];
  amounts: string[];
  actions: string[];
  docs: string[];
  isImportant: boolean;
  createdAt: string; // ISO timestamp
  sourceType?: 'typed' | 'voice' | 'pdf' | 'image' | 'txt' | 'sample';
}

export interface TaskItem {
  id: string;
  title: string;
  dueDate: string; // Local YYYY-MM-DD or ''
  priority: TaskPriority;
  isDone: boolean;
  noticeId?: string;
  createdAt: string;
}

export interface BookAnalysis {
  questions: string[];
  keyPoints: string[];
  highlights: string[];
  wordCount: number;
}

export interface StudyBook {
  id: string;
  title: string;
  subject: string;
  bookText: string;
  analysis: BookAnalysis;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: 'Student' | 'Parent' | 'Staff' | 'Guest';
  photo?: string; // base64 data URL
  lang: string; // BCP-47 e.g. 'en-IN', 'kn-IN', 'hi-IN'
  theme: 'light' | 'dark';
  speechRate: number;
  voiceURI?: string;
  isGuest: boolean;
}

export interface LocalAccountRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'Student' | 'Parent' | 'Staff';
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}
