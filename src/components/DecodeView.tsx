import { useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  FileText,
  Mic,
  MicOff,
  Plus,
  Printer,
  ScanText,
  Star,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { DecodedNotice, TaskPriority } from '../types';
import { formatDayMonthTile, formatShortDate, getDateStatus } from '../utils/dateUtils';
import { extractTextFromFile } from '../utils/fileExtract';
import { decodeNoticeText } from '../utils/noticeEngine';
import { SAMPLE_NOTICES } from '../utils/sampleData';

interface DecodeViewProps {
  currentNotice: DecodedNotice | null;
  savedIds: Set<string>;
  preferredLang: string;
  onDecoded: (notice: DecodedNotice) => void;
  onSaveNotice: (notice: DecodedNotice) => void;
  onToggleImportant: (noticeId: string) => void;
  onAddTask: (title: string, dueDate: string, priority: TaskPriority, noticeId?: string) => void;
  onOpenReader: (notice: DecodedNotice) => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

export function DecodeView({
  currentNotice,
  savedIds,
  preferredLang,
  onDecoded,
  onSaveNotice,
  onToggleImportant,
  onAddTask,
  onOpenReader,
  onToast,
}: DecodeViewProps) {
  const [inputText, setInputText] = useState(currentNotice?.noticeText ?? '');
  const [sourceType, setSourceType] = useState<DecodedNotice['sourceType']>('typed');
  const [extractStatus, setExtractStatus] = useState<{ message: string; percent?: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const isSaved = currentNotice ? savedIds.has(currentNotice.id) : false;

  const handleDecode = (textOverride?: string, typeOverride?: DecodedNotice['sourceType']) => {
    const textToUse = (textOverride ?? inputText).trim();
    if (textToUse.length < 10) {
      setErrorMsg('Please enter or upload at least one sentence of notice text to decode.');
      return;
    }
    setErrorMsg('');
    const result = decodeNoticeText(textToUse, typeOverride ?? sourceType);
    onDecoded(result);
    onToast(`Decoded as ${result.category}`, 'success');
  };

  const handleLoadSample = (text: string) => {
    setInputText(text);
    setSourceType('sample');
    setErrorMsg('');
    const result = decodeNoticeText(text, 'sample');
    onDecoded(result);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    setExtractStatus({ message: 'Preparing file...', percent: 5 });
    try {
      const { text, sourceType: src } = await extractTextFromFile(file, (message, percent) => {
        setExtractStatus({ message, percent });
      });
      setInputText(text);
      setSourceType(src);
      setExtractStatus(null);
      const result = decodeNoticeText(text, src);
      onDecoded(result);
      onToast(`Extracted text from ${file.name}`, 'success');
    } catch (err) {
      setExtractStatus(null);
      const msg = err instanceof Error ? err.message : 'Unable to read this file.';
      setErrorMsg(msg);
      onToast(msg, 'error');
    }
  };

  const toggleVoiceInput = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!Recognition) {
      const msg = 'Voice input is not supported in this browser. Use Google Chrome or Microsoft Edge, or type the notice directly.';
      setErrorMsg(msg);
      onToast('Voice input unavailable in this browser', 'info');
      return;
    }

    setErrorMsg('');
    const recognition = new Recognition();
    recognition.lang = preferredLang || 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const chunks: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        chunks.push(event.results[i][0].transcript);
      }
      const combined = chunks.join(' ').trim();
      setInputText((prev) => (prev ? `${prev.trim()} ${combined}` : combined));
      setSourceType('voice');
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setErrorMsg(`Microphone error: ${event.error}. Check browser microphone permissions.`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setErrorMsg('Could not start microphone. Please try again.');
    }
  };

  const handleCopySummary = async () => {
    if (!currentNotice) return;
    const lines = [
      currentNotice.title,
      `Category: ${currentNotice.category}`,
      currentNotice.amounts.length > 0 ? `Amounts: ${currentNotice.amounts.join(', ')}` : '',
      currentNotice.dates.length > 0
        ? `Dates:\n${currentNotice.dates.map((d) => `- ${formatShortDate(d.date)}: ${d.text}`).join('\n')}`
        : '',
      currentNotice.actions.length > 0
        ? `To-Do:\n${currentNotice.actions.map((a) => `- ${a}`).join('\n')}`
        : '',
      currentNotice.docs.length > 0
        ? `Documents:\n${currentNotice.docs.map((d) => `- ${d}`).join('\n')}`
        : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n\n'));
      setCopied(true);
      onToast('Summary copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast('Unable to copy automatically in this browser', 'error');
    }
  };

  const handleAddAllActions = () => {
    if (!currentNotice) return;
    const nextDate = currentNotice.dates.find((d) => getDateStatus(d.date).diff >= 0)?.date ?? '';
    currentNotice.actions.forEach((act) => {
      const shortTitle = act.length > 100 ? `${act.slice(0, 97)}...` : act;
      onAddTask(shortTitle, nextDate, 'Medium', currentNotice.id);
    });
    onToast(`Added ${currentNotice.actions.length} action items to Tasks`, 'success');
  };

  // Compute "Next Date" summary value
  const nextDateSummary = (() => {
    if (!currentNotice || currentNotice.dates.length === 0) return { main: 'None found', sub: '' };
    const upcoming = currentNotice.dates.find((d) => getDateStatus(d.date).diff >= 0);
    if (upcoming) {
      return { main: formatShortDate(upcoming.date), sub: getDateStatus(upcoming.date).label };
    }
    return { main: 'All passed', sub: `Last: ${formatShortDate(currentNotice.dates[currentNotice.dates.length - 1].date)}` };
  })();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="no-print">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Decode Notice
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Paste text, dictate with your microphone, or upload a PDF, image, or text file. Analysis runs locally using pattern-matching rules.
        </p>
      </div>

      {/* Input Workbench */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.pdf,image/png,image/jpeg,image/webp,image/bmp"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4" />
              Upload PDF / Image / TXT
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isListening
                  ? 'bg-red-700 border-red-700 text-white hover:bg-red-800'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListening ? 'Stop dictation' : 'Voice input'}
            </button>
          </div>

          {inputText && (
            <button
              type="button"
              onClick={() => {
                setInputText('');
                setErrorMsg('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
              Clear text
            </button>
          )}
        </div>

        {/* File extraction progress */}
        {extractStatus && (
          <div className="rounded-lg bg-slate-100 dark:bg-slate-800 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
              <span>{extractStatus.message}</span>
              {typeof extractStatus.percent === 'number' && (
                <span className="font-mono tabular-nums">{extractStatus.percent}%</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-indigo-800 dark:bg-indigo-500 transition-all duration-200"
                style={{ width: `${extractStatus.percent ?? 30}%` }}
              />
            </div>
          </div>
        )}

        <textarea
          value={inputText}
          onChange={(e) => {
            setInputText(e.target.value);
            setSourceType('typed');
            if (errorMsg) setErrorMsg('');
          }}
          rows={6}
          placeholder="Paste or type your college notice here... Example: All students of BCA III Semester must collect their hall tickets on 10 December 2026 and pay the exam fee of Rs. 1200 on or before 5 December 2026."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-700 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-slate-900 leading-relaxed resize-y"
        />

        {errorMsg && (
          <p className="text-sm text-red-700 dark:text-red-400" role="alert">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Load sample:</span>
            {SAMPLE_NOTICES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => handleLoadSample(sample.text)}
                className="text-indigo-800 dark:text-indigo-400 hover:underline font-medium"
              >
                {sample.category === 'Examinations' ? 'Exam notice' : sample.category}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleDecode()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ScanText className="w-4 h-4" />
            Decode notice
          </button>
        </div>
      </section>

      {/* Decoded Result */}
      {currentNotice ? (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Result Header */}
          <div className="px-5 sm:px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-800 dark:text-indigo-400">
                  {currentNotice.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>Decoded notice</span>
                {currentNotice.sourceType && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{currentNotice.sourceType} input</span>
                  </>
                )}
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100 text-balance">
                {currentNotice.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
              <button
                type="button"
                onClick={() => onSaveNotice(currentNotice)}
                disabled={isSaved}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-indigo-800 text-white hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500'
                }`}
              >
                {isSaved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                {isSaved ? 'Saved' : 'Save notice'}
              </button>

              {isSaved && (
                <button
                  type="button"
                  onClick={() => onToggleImportant(currentNotice.id)}
                  aria-label={currentNotice.isImportant ? 'Unmark as important' : 'Mark as important'}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    currentNotice.isImportant
                      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Star className={`w-4 h-4 ${currentNotice.isImportant ? 'fill-current' : ''}`} />
                  {currentNotice.isImportant ? 'Important' : 'Mark important'}
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenReader(currentNotice)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                Read aloud
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                aria-label="Print summary"
                title="Print summary"
                className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4-column Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Type</div>
              <div className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {currentNotice.category}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Next date</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {nextDateSummary.main}
              </div>
              {nextDateSummary.sub && (
                <div className="text-xs text-slate-500 dark:text-slate-400">{nextDateSummary.sub}</div>
              )}
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Amounts</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {currentNotice.amounts.length > 0 ? currentNotice.amounts.join(', ') : 'None mentioned'}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">To-do items</div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {currentNotice.actions.length} {currentNotice.actions.length === 1 ? 'item' : 'items'}
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-8">
            {/* Key Points */}
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Key points
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {currentNotice.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-1 tabular-nums shrink-0">
                      0{i + 1}.
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dates (Local time fixed!) */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Extracted dates
              </h3>
              {currentNotice.dates.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No specific dates were detected in this notice.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {currentNotice.dates.map((d, idx) => {
                    const tile = formatDayMonthTile(d.date);
                    const status = getDateStatus(d.date);
                    return (
                      <li
                        key={`${d.date}-${idx}`}
                        className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-14 h-14 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center shrink-0">
                            <span className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100 leading-none tabular-nums">
                              {tile.day}
                            </span>
                            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-0.5">
                              {tile.month}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                              {d.text}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                {formatShortDate(d.date)}
                              </span>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                              <span
                                className={
                                  status.kind === 'overdue'
                                    ? 'text-slate-500 dark:text-slate-400'
                                    : status.kind === 'today'
                                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                                    : 'text-emerald-700 dark:text-emerald-400 font-medium'
                                }
                              >
                                {status.label}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const taskTitle = d.text.length > 90 ? `${d.text.slice(0, 87)}...` : d.text;
                            onAddTask(taskTitle, d.date, status.kind === 'today' ? 'High' : 'Medium', currentNotice.id);
                            onToast('Added deadline to Tasks', 'success');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 no-print"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add task
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Required Actions & Documents */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Action checklist
                  </h3>
                  {currentNotice.actions.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAddAllActions}
                      className="text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 no-print"
                    >
                      Add all to tasks
                    </button>
                  )}
                </div>
                {currentNotice.actions.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No direct action sentences detected.
                  </p>
                ) : (
                  <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                    {currentNotice.actions.map((action, i) => (
                      <li key={i} className="flex items-start justify-between gap-3">
                        <span className="leading-relaxed">{action}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextDate = currentNotice.dates.find((d) => getDateStatus(d.date).diff >= 0)?.date ?? '';
                            const short = action.length > 90 ? `${action.slice(0, 87)}...` : action;
                            onAddTask(short, nextDate, 'Medium', currentNotice.id);
                            onToast('Task created', 'success');
                          }}
                          title="Add to tasks"
                          className="p-1.5 rounded-md text-slate-500 hover:text-indigo-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-indigo-300 dark:hover:bg-slate-800 shrink-0 no-print"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  Required documents
                </h3>
                {currentNotice.docs.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No documents, certificates, or ID cards mentioned.
                  </p>
                ) : (
                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {currentNotice.docs.map((doc, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <FileText className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                        <span className="leading-relaxed">{doc}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Original Notice Toggle */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowOriginal((prev) => !prev)}
                className="text-sm font-medium text-indigo-800 dark:text-indigo-400 hover:underline no-print"
              >
                {showOriginal ? 'Hide original notice text' : 'Show original notice text for verification'}
              </button>
              {showOriginal && (
                <pre className="mt-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                  {currentNotice.noticeText}
                </pre>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <ScanText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Ready to decode your first notice
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Paste a college circular above, upload a PDF or photograph, or pick a sample notice to see instant structured extraction.
          </p>
        </section>
      )}
    </div>
  );
}
