import { useRef, useState } from 'react';
import { BookOpen, Plus, Trash2, Upload, X } from 'lucide-react';
import { StudyBook } from '../types';
import { analyzeStudyBook } from '../utils/bookEngine';
import { formatShortDate } from '../utils/dateUtils';
import { extractTextFromFile } from '../utils/fileExtract';
import { SAMPLE_BOOK_CHAPTER } from '../utils/sampleData';
import { LIMITS } from '../utils/storage';

interface BooksViewProps {
  books: StudyBook[];
  onAddBook: (book: StudyBook) => void;
  onDeleteBook: (id: string) => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function BooksView({ books, onAddBook, onDeleteBook, onToast }: BooksViewProps) {
  const [selectedId, setSelectedId] = useState<string>(books[0]?.id ?? '');
  const [showAddForm, setShowAddForm] = useState(books.length === 0);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [bookText, setBookText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [activeTab, setActiveTab] = useState<'questions' | 'points' | 'highlights' | 'source'>('questions');

  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeBook = books.find((b) => b.id === selectedId) ?? books[0] ?? null;

  const handleLoadSample = () => {
    setTitle(SAMPLE_BOOK_CHAPTER.title);
    setSubject(SAMPLE_BOOK_CHAPTER.subject);
    setBookText(SAMPLE_BOOK_CHAPTER.text);
    setErrorMsg('');
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setExtracting(true);
    setErrorMsg('');
    try {
      const res = await extractTextFromFile(file);
      const clipped = res.text.slice(0, LIMITS.maxBookChars);
      setBookText(clipped);
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
      onToast(`Loaded text from ${file.name}`, 'success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to extract text from file.');
    } finally {
      setExtracting(false);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (books.length >= LIMITS.maxBooks) {
      setErrorMsg(`You can store up to ${LIMITS.maxBooks} study chapters. Delete one to add another.`);
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Please enter a chapter or book title.');
      return;
    }
    if (bookText.trim().length < 40) {
      setErrorMsg('Please paste or upload at least a short paragraph of study text.');
      return;
    }
    setErrorMsg('');
    const clipped = bookText.trim().slice(0, LIMITS.maxBookChars);
    const analysis = analyzeStudyBook(clipped);
    const created: StudyBook = {
      id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      subject: subject.trim() || 'General',
      bookText: clipped,
      analysis,
      createdAt: new Date().toISOString(),
    };
    onAddBook(created);
    setSelectedId(created.id);
    setTitle('');
    setSubject('');
    setBookText('');
    setShowAddForm(false);
    setActiveTab('questions');
    onToast(`Generated ${analysis.questions.length} revision questions`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Study Books
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Add textbook chapters to generate likely exam questions, key revision points, and term highlights. ({books.length}/{LIMITS.maxBooks} chapters stored)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium whitespace-nowrap shrink-0"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'Cancel' : 'Add chapter'}
        </button>
      </div>

      {/* Add Book Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Add a book or chapter
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={handleLoadSample}
                className="font-medium text-indigo-800 dark:text-indigo-400 hover:underline"
              >
                Load sample chapter
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,.pdf,image/png,image/jpeg"
                onChange={handleFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={extracting}
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-800 dark:hover:text-indigo-400"
              >
                <Upload className="w-3.5 h-3.5" />
                {extracting ? 'Reading file...' : 'Upload file'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chapter title, e.g. Database Normalization"
              className="h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject, e.g. DBMS (BCA III Sem)"
              className="h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <textarea
            value={bookText}
            onChange={(e) => setBookText(e.target.value)}
            rows={7}
            maxLength={LIMITS.maxBookChars}
            placeholder="Paste notes or chapter content here..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 leading-relaxed"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {bookText.length.toLocaleString()} / {LIMITS.maxBookChars.toLocaleString()} characters
            </span>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium whitespace-nowrap"
            >
              Generate revision notes
            </button>
          </div>

          {errorMsg && (
            <p className="text-sm text-red-700 dark:text-red-400" role="alert">
              {errorMsg}
            </p>
          )}
        </form>
      )}

      {/* Library + Inspector */}
      {books.length === 0 ? (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <BookOpen className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No study books yet. Add a chapter above to build likely exam questions and key points.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar list */}
          <section className="lg:col-span-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
            {books.map((book) => {
              const selected = activeBook?.id === book.id;
              return (
                <div
                  key={book.id}
                  className={`p-4 flex items-start justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(book.id)}
                    className="text-left min-w-0 flex-1"
                  >
                    <p
                      className={`text-sm font-semibold truncate ${
                        selected
                          ? 'text-indigo-900 dark:text-indigo-200'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {book.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      {book.subject} · {book.analysis.questions.length} questions
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBook(book.id)}
                    aria-label="Delete chapter"
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/50 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </section>

          {/* Active Book Analysis */}
          {activeBook && (
            <section className="lg:col-span-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {activeBook.subject} · {activeBook.analysis.wordCount.toLocaleString()} words · Added{' '}
                  {formatShortDate(activeBook.createdAt.slice(0, 10))}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {activeBook.title}
                </h2>

                <div className="mt-4 inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto">
                  {(
                    [
                      ['questions', `Questions (${activeBook.analysis.questions.length})`],
                      ['points', `Key points (${activeBook.analysis.keyPoints.length})`],
                      ['highlights', `Highlights (${activeBook.analysis.highlights.length})`],
                      ['source', 'Source text'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === id
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                {activeTab === 'questions' && (
                  <ol className="space-y-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {activeBook.analysis.questions.map((q, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="font-mono text-xs text-slate-400 mt-0.5 tabular-nums shrink-0">
                          Q{i + 1}.
                        </span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {activeTab === 'points' && (
                  <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeBook.analysis.keyPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="font-mono text-xs text-slate-400 mt-0.5 tabular-nums shrink-0">
                          0{i + 1}.
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'highlights' && (
                  <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm text-slate-700 dark:text-slate-300">
                    {activeBook.analysis.highlights.map((h, i) => (
                      <li key={i} className="py-3 first:pt-0 last:pb-0 leading-relaxed">
                        {h}
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'source' && (
                  <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeBook.bookText}
                  </pre>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
