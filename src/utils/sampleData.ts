import { DecodedNotice, StudyBook, TaskItem, UserProfile } from '../types';
import { analyzeStudyBook } from './bookEngine';
import { addDaysToKey, getTodayKey } from './dateUtils';
import { decodeNoticeText } from './noticeEngine';

export const REPORT_PDF_PATH = '/assets/aistudio/DOC-20261224-WA0009_0bd80381.pdf';

export const SAMPLE_NOTICES: Array<{ label: string; category: string; text: string }> = [
  {
    label: 'Semester End Exam (Report Sample)',
    category: 'Examinations',
    text: `Notice: Semester End Examination – December 2026
All students of BCA III Semester must collect their hall tickets from the examination section on 10 December 2026.
Students should pay the examination fee of Rs. 1200 at the accounts office on or before 5 December 2026.
A late fine of Rs. 100 will apply after the last date.
Students must bring their college ID card and hall ticket to every examination.
No student will be allowed into the examination hall without valid documents.`,
  },
  {
    label: 'Annual Tech & Cultural Fest',
    category: 'Events',
    text: `Circular: Annual Tech and Cultural Fest – January 2027
The Faculty of Computer Applications invites students to participate in the Annual Tech and Cultural Fest scheduled for 12 January 2027 at the Main Auditorium.
Interested participants should register online and pay a registration fee of Rs. 250 on or before 5 January 2027.
Team leaders must submit their project abstract before 8 January 2027.
Participants must bring their college ID card and registration receipt on the day of the event.`,
  },
  {
    label: 'Tuition Fee Payment Reminder',
    category: 'Fees',
    text: `Notice: Even Semester Tuition Fee Payment Reminder
All BCA students are informed to pay the even semester tuition fee of Rs. 14,500 through the university challan on or before 6 January 2027.
A late fine of Rs. 500 will be charged for payments made after 6 January 2027.
Students must submit the stamped bank challan copy and fee receipt at the administrative office before 9 January 2027.`,
  },
  {
    label: 'Scholarship Verification & Admission',
    category: 'Admissions',
    text: `Notice: Merit Scholarship Eligibility & Verification
Eligible first and second year BCA students applying for the state merit scholarship must submit their application form on or before 15 January 2027.
Students should carry their marks card, income certificate, Aadhaar copy, bank passbook, and bonafide certificate for verification at Room 204.
Final merit list will be published on 22 January 2027.`,
  },
  {
    label: 'Mini Project Review Schedule',
    category: 'Academics',
    text: `Academic Circular: BCA III Semester Project Review
All students must submit their printed mini project report and soft copy journal by 4 January 2027.
Internal viva and live demonstration will be held on 7 January 2027 in Computer Lab 2 starting at 9:30 AM.
Students must bring their signed observation book and college ID card for the project evaluation.`,
  },
];

export const SAMPLE_BOOK_CHAPTER = {
  title: 'Process Scheduling & CPU Management',
  subject: 'Operating Systems (BCA III Sem)',
  text: `Process Scheduling is the activity of the process manager that handles the removal of the running process from the CPU and the selection of another process on the basis of a particular strategy.
CPU scheduling is essential for multiprogramming operating systems to maximize CPU utilization and improve responsiveness.
First Come First Served (FCFS) is the simplest CPU scheduling algorithm that executes processes strictly in the order they arrive in the ready queue.
The main advantage of FCFS is that it is easy to understand and implement, while its major disadvantage is the convoy effect where short processes wait behind a long process.
Shortest Job First (SJF) is a scheduling algorithm that selects the waiting process with the smallest execution time to execute next.
Round Robin scheduling is a preemptive algorithm designed specifically for time-sharing systems where each process receives a fixed time quantum.
Context switching refers to the process of storing the state of a running process and loading the saved state of the next process.
The key scheduling criteria include CPU utilization, throughput, turnaround time, waiting time, and response time.
Turnaround time is the total time taken between the submission of a process and its completion.
Waiting time is the total amount of time a process spends waiting in the ready queue.`,
};

export function createInitialSeedData(): {
  profile: UserProfile;
  notices: DecodedNotice[];
  tasks: TaskItem[];
  books: StudyBook[];
} {
  const today = getTodayKey();
  const in3 = addDaysToKey(today, 3);
  const in5 = addDaysToKey(today, 5);
  const in7 = addDaysToKey(today, 7);
  const in2 = addDaysToKey(today, 2);

  const examNotice = decodeNoticeText(SAMPLE_NOTICES[0].text, 'sample');
  examNotice.id = 'seed-exam-dec-2026';
  examNotice.isImportant = true;
  examNotice.createdAt = '2026-12-21T14:41:12.000Z';

  const festNotice = decodeNoticeText(
    `Circular: Annual Tech & Cultural Fest Registration\nThe Faculty of Computer Applications invites all students to the Annual Tech Fest scheduled on ${formatSimpleDate(in7)} at the Main Auditorium.\nParticipants should pay the registration fee of Rs. 250 on or before ${formatSimpleDate(in3)}.\nStudents must bring their college ID card and registration receipt on the event day.`,
    'sample'
  );
  festNotice.id = 'seed-fest-upcoming';
  festNotice.createdAt = new Date(Date.now() - 86400000 * 2).toISOString();

  const feeNotice = decodeNoticeText(
    `Notice: Even Semester Fee Payment Reminder\nAll BCA students should pay the semester examination and lab fee of Rs. 1,450 at the accounts office on or before ${formatSimpleDate(in5)}.\nA late fine of Rs. 200 applies after the deadline.\nStudents must submit the stamped bank challan copy and college ID card at Room 108.`,
    'sample'
  );
  feeNotice.id = 'seed-fee-upcoming';
  feeNotice.isImportant = true;
  feeNotice.createdAt = new Date(Date.now() - 86400000).toISOString();

  const tasks: TaskItem[] = [
    {
      id: 'seed-task-1',
      title: 'Lab external preparation & record signing',
      dueDate: in2,
      priority: 'Medium',
      isDone: false,
      noticeId: examNotice.id,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'seed-task-2',
      title: 'Pay Rs. 250 Tech Fest registration fee',
      dueDate: in3,
      priority: 'High',
      isDone: false,
      noticeId: festNotice.id,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'seed-task-3',
      title: 'Collect hall ticket & verify ID card copy',
      dueDate: in5,
      priority: 'High',
      isDone: false,
      noticeId: feeNotice.id,
      createdAt: new Date(Date.now() - 43200000).toISOString(),
    },
    {
      id: 'seed-task-4',
      title: 'Review semester syllabus checklist',
      dueDate: addDaysToKey(today, -1),
      priority: 'Low',
      isDone: true,
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
  ];

  const book: StudyBook = {
    id: 'seed-book-os',
    title: SAMPLE_BOOK_CHAPTER.title,
    subject: SAMPLE_BOOK_CHAPTER.subject,
    bookText: SAMPLE_BOOK_CHAPTER.text,
    analysis: analyzeStudyBook(SAMPLE_BOOK_CHAPTER.text),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  };

  const profile: UserProfile = {
    name: 'Guest Student',
    email: 'guest@local.browser',
    role: 'Guest',
    lang: 'en-IN',
    theme: 'light',
    speechRate: 1.0,
    isGuest: true,
  };

  return {
    profile,
    notices: [feeNotice, festNotice, examNotice],
    tasks,
    books: [book],
  };
}

function formatSimpleDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${d} ${months[m - 1]} ${y}`;
}

export const LANGUAGES = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'kn-IN', label: 'Kannada' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'mr-IN', label: 'Marathi' },
];

export const PROJECT_METADATA = {
  title: 'Smart Notice Decoder',
  degree: 'Bachelor of Computer Applications (III Semester)',
  faculty: 'Faculty of Computer Applications',
  university: 'Sharnbasva University',
  location: 'Sharan Nagar, Kalaburagi – 585103, Karnataka, India',
  academicYear: '2025–2026',
  author: 'Roopa Malipatil',
  usn: 'SG25BCA115',
  guide: 'Prof. Archana',
  chairperson: 'Prof. Manjunath Reddy',
  abstract:
    'Students and parents receive many notices from colleges: examination timetables, fee reminders, event circulars and admission announcements. These are usually long paragraphs in formal language, and important facts such as the last date, the amount to be paid and the documents to be carried are easily missed. Smart Notice Decoder accepts a notice and turns it into a short, clear view showing the type of notice, key points, important dates, amounts, required documents and a to-do list.',
  stackComparison: [
    { layer: 'Front End', report: 'HTML5, CSS3, JavaScript', live: 'React 19, TypeScript, Tailwind CSS v4' },
    { layer: 'Text Extraction', report: 'PDF.js & Tesseract.js', live: 'pdfjs-dist & tesseract.js (in-browser)' },
    { layer: 'Speech Support', report: 'Web Speech API', live: 'Web Speech Recognition & Synthesis' },
    { layer: 'Notice Analysis', report: 'Rule-based pattern matching', live: 'Rule-based engine with local-date fix' },
    { layer: 'Persistence', report: 'PHP + MySQL (XAMPP, 5 tables)', live: 'Browser localStorage (exportable JSON)' },
  ],
  functionalRequirements: [
    { id: 'FR1', desc: 'Register a user with name, e-mail and password' },
    { id: 'FR2', desc: 'Log in, log out and remember the user (or continue as Guest)' },
    { id: 'FR3', desc: 'Accept notice text by typing, voice or file upload (PDF, image, TXT)' },
    { id: 'FR4', desc: 'Decode the notice and display category, dates, amounts and actions' },
    { id: 'FR5', desc: 'Read the decoded result aloud with pause, resume and stop' },
    { id: 'FR6', desc: 'Save, open, search and delete notices' },
    { id: 'FR7', desc: 'Mark notices as important' },
    { id: 'FR8', desc: 'Add, complete and delete tasks with date and priority' },
    { id: 'FR9', desc: 'Show notice dates and tasks on a calendar' },
    { id: 'FR10', desc: 'Show totals and upcoming items on a dashboard' },
    { id: 'FR11', desc: 'Add books and generate questions, key points and highlights' },
    { id: 'FR12', desc: 'Update profile name, photograph and language' },
  ],
  databaseTables: [
    {
      name: 'users',
      columns: 'id (PK), name, email (UNIQUE), password_hash, photo, lang, created_at',
      note: 'Stores registered accounts with hashed passwords and profile preferences.',
    },
    {
      name: 'notices',
      columns: 'id (PK), user_id (FK), client_id, title, category, summary, notice_text, dates_json, actions_json, docs_json, created_at, is_important',
      note: 'Stores original and decoded notices with JSON lists for dates, actions, and documents.',
    },
    {
      name: 'books',
      columns: 'id (PK), user_id (FK), client_id, title, subject, book_text, analysis_json, highlights_json, created_at',
      note: 'Stores up to 15 study chapters per user (up to 200,000 characters each).',
    },
    {
      name: 'tasks',
      columns: 'id (PK), user_id (FK), client_id, title, due_date, priority, is_done, notice_client_id, created_at',
      note: 'Links tasks directly to notices and displays them on the calendar and dashboard.',
    },
    {
      name: 'user_settings',
      columns: 'user_id (PK, FK), setting_key (PK), setting_value, updated_at',
      note: 'Key-value preferences including theme, speech voice, and read reminders.',
    },
  ],
  testCases: [
    { no: 1, test: 'Open the login / app page', expected: 'Interface displays cleanly', reportStatus: 'Passed', webStatus: 'Passed' },
    { no: 2, test: 'Log in or continue as guest', expected: 'Home page shows user name', reportStatus: 'Passed', webStatus: 'Passed' },
    { no: 3, test: 'Enter a wrong password', expected: 'Clear error message shown', reportStatus: 'Pending', webStatus: 'Passed' },
    { no: 4, test: 'Register an existing e-mail', expected: 'Registration is refused', reportStatus: 'Pending', webStatus: 'Passed' },
    { no: 5, test: 'Decode the sample notice', expected: 'Category is Examinations', reportStatus: 'Passed', webStatus: 'Passed' },
    { no: 6, test: 'Check decoded dates (local time)', expected: '10 December stays 10 December', reportStatus: 'Failed', webStatus: 'Fixed' },
    { no: 7, test: 'Add a task with a date', expected: 'Task appears as upcoming', reportStatus: 'Passed', webStatus: 'Passed' },
    { no: 8, test: 'View the dashboard', expected: 'Task count and dates shown', reportStatus: 'Passed', webStatus: 'Passed' },
    { no: 9, test: 'Save & reload a notice', expected: 'Saved notice persists across reloads', reportStatus: 'Passed', webStatus: 'Passed' },
    { no: 10, test: 'Invalid or empty form input', expected: 'Clear inline validation message', reportStatus: 'Pending', webStatus: 'Passed' },
    { no: 11, test: 'Upload a text PDF / image / TXT', expected: 'Extracted text appears in input box', reportStatus: 'Pending', webStatus: 'Passed' },
  ],
};
