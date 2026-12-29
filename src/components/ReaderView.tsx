import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { DecodedNotice } from '../types';
import { splitSentences } from '../utils/noticeEngine';
import { LANGUAGES } from '../utils/sampleData';

interface ReaderViewProps {
  notices: DecodedNotice[];
  activeNotice: DecodedNotice | null;
  preferredLang: string;
  speechRate: number;
  onUpdateRate: (rate: number) => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function ReaderView({
  notices,
  activeNotice,
  preferredLang,
  speechRate,
  onUpdateRate,
  onToast,
}: ReaderViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    activeNotice?.id ?? notices[0]?.id ?? 'custom'
  );
  const [customText, setCustomText] = useState('');
  const [readMode, setReadMode] = useState<'decoded' | 'original'>('decoded');
  const [lang, setLang] = useState(preferredLang || 'en-IN');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [currentIdx, setCurrentIdx] = useState<number>(-1);

  const cancelledRef = useRef(false);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      const preferred = list.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)));
      if (preferred && !voiceURI) {
        setVoiceURI(preferred.voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      cancelledRef.current = true;
      window.speechSynthesis.cancel();
    };
  }, [supported, lang, voiceURI]);

  const sourceNotice = useMemo(() => {
    if (selectedId === 'custom') return null;
    if (activeNotice && activeNotice.id === selectedId) return activeNotice;
    return notices.find((n) => n.id === selectedId) ?? activeNotice ?? notices[0] ?? null;
  }, [selectedId, activeNotice, notices]);

  const fullText = useMemo(() => {
    if (selectedId === 'custom') return customText.trim();
    if (!sourceNotice) return '';
    if (readMode === 'original') return sourceNotice.noticeText;
    const parts = [
      sourceNotice.title,
      `Category: ${sourceNotice.category}.`,
      sourceNotice.amounts.length > 0 ? `Amounts mentioned: ${sourceNotice.amounts.join(', ')}.` : '',
      ...sourceNotice.keyPoints,
    ].filter(Boolean);
    return parts.join(' ');
  }, [selectedId, customText, sourceNotice, readMode]);

  const sentences = useMemo(() => splitSentences(fullText), [fullText]);

  const speakFrom = (index: number) => {
    if (!supported) {
      onToast('Speech synthesis is not supported in this browser.', 'error');
      return;
    }
    if (index >= sentences.length) {
      setStatus('idle');
      setCurrentIdx(-1);
      return;
    }

    cancelledRef.current = false;
    setCurrentIdx(index);
    setStatus('playing');

    const utterance = new SpeechSynthesisUtterance(sentences[index]);
    utterance.lang = lang;
    utterance.rate = speechRate;
    const chosenVoice = voices.find((v) => v.voiceURI === voiceURI);
    if (chosenVoice) utterance.voice = chosenVoice;

    utterance.onend = () => {
      if (!cancelledRef.current) {
        speakFrom(index + 1);
      }
    };
    utterance.onerror = () => {
      if (!cancelledRef.current) {
        setStatus('idle');
        setCurrentIdx(-1);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePlay = () => {
    if (!supported) {
      onToast('Read aloud is not supported in this browser.', 'error');
      return;
    }
    if (sentences.length === 0) {
      onToast('Select a notice or enter text to read aloud.', 'info');
      return;
    }
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }
    window.speechSynthesis.cancel();
    speakFrom(0);
  };

  const handlePause = () => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setStatus('paused');
  };

  const handleStop = () => {
    if (!supported) return;
    cancelledRef.current = true;
    window.speechSynthesis.cancel();
    setStatus('idle');
    setCurrentIdx(-1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Reader
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Listen to decoded summaries or full notices using your browser&apos;s built-in voices. Supports English and available Indian language voices.
        </p>
      </div>

      {!supported && (
        <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-900 dark:text-amber-200">
          Your browser does not support Web Speech synthesis. Try Google Chrome or Microsoft Edge for audio playback.
        </div>
      )}

      {/* Controls */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Source text
            </span>
            <select
              value={selectedId}
              onChange={(e) => {
                handleStop();
                setSelectedId(e.target.value);
              }}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              {activeNotice && !notices.some((n) => n.id === activeNotice.id) && (
                <option value={activeNotice.id}>Current decoded: {activeNotice.title}</option>
              )}
              {notices.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
              <option value="custom">Custom text</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Language
            </span>
            <select
              value={lang}
              onChange={(e) => {
                handleStop();
                setLang(e.target.value);
                setVoiceURI('');
              }}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Device voice
            </span>
            <select
              value={voiceURI}
              onChange={(e) => {
                handleStop();
                setVoiceURI(e.target.value);
              }}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="">Browser default</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            {status === 'playing' ? (
              <button
                type="button"
                onClick={handlePause}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium whitespace-nowrap shrink-0"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePlay}
                disabled={!supported}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-800 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4" />
                {status === 'paused' ? 'Resume' : 'Start reading'}
              </button>
            )}

            <button
              type="button"
              onClick={handleStop}
              disabled={status === 'idle'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 text-sm font-medium whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
              Stop
            </button>

            {selectedId !== 'custom' && (
              <div className="ml-1 inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    handleStop();
                    setReadMode('decoded');
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    readMode === 'decoded'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Decoded summary
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleStop();
                    setReadMode('original');
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    readMode === 'original'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Original text
                </button>
              </div>
            )}
          </div>

          <label className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
            <span className="whitespace-nowrap">Speed</span>
            <input
              type="range"
              min={0.7}
              max={1.5}
              step={0.1}
              value={speechRate}
              onChange={(e) => onUpdateRate(Number(e.target.value))}
              className="w-28 accent-indigo-800 dark:accent-indigo-500"
            />
            <span className="font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums w-8 text-right">
              {speechRate.toFixed(1)}x
            </span>
          </label>
        </div>
      </section>

      {/* Transcript / Editor */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        {selectedId === 'custom' ? (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-900 dark:text-slate-100">
              Enter text to listen to
            </label>
            <textarea
              value={customText}
              onChange={(e) => {
                handleStop();
                setCustomText(e.target.value);
              }}
              rows={8}
              placeholder="Paste any notice, circular, or study notes here to read aloud..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100 leading-relaxed"
            />
          </div>
        ) : sentences.length === 0 ? (
          <div className="py-10 text-center">
            <Volume2 className="w-7 h-7 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No text selected. Choose a saved notice or switch to Custom text.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
              <span>Click any sentence to start reading from there</span>
              <span className="font-mono tabular-nums">{sentences.length} sentences</span>
            </div>
            <div className="space-y-1.5">
              {sentences.map((s, idx) => {
                const active = idx === currentIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (!supported) return;
                      window.speechSynthesis.cancel();
                      speakFrom(idx);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm leading-relaxed transition-colors ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-950 dark:text-indigo-100 font-medium'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
