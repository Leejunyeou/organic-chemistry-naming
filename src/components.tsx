import { useEffect, useRef, type ReactNode } from 'react';
import { IconAlertTriangle, IconCheckCircle, IconX, IconXCircle } from './icons.tsx';
import type { AnswerEvaluation, LanguageMode } from './types.ts';

const LANGUAGE_LABELS: { id: LanguageMode; label: string }[] = [
  { id: 'ko', label: '한글' },
  { id: 'en', label: '영문' },
  { id: 'mixed', label: '둘 다' }
];

export const inputPlaceholder: Record<LanguageMode, string> = {
  ko: '한글 이름',
  en: '영문 이름',
  mixed: '한글 또는 영문 이름'
};

export function LanguageModeSelector({
  mode,
  modes = ['ko', 'en', 'mixed'],
  onChange
}: {
  mode: LanguageMode;
  modes?: LanguageMode[];
  onChange: (mode: LanguageMode) => void;
}) {
  return (
    <div className="inline-flex rounded-lg bg-slate-100 p-1" role="group" aria-label="이름 언어">
        {LANGUAGE_LABELS.filter((item) => modes.includes(item.id)).map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            onClick={() => onChange(item.id)}
            className={`px-3 py-1 rounded-md text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              mode === item.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
    </div>
  );
}

const FEEDBACK = {
  exact: {
    box: 'bg-green-50 border-green-300 text-green-900',
    label: '정답',
    icon: <IconCheckCircle className="w-5 h-5 text-green-600 shrink-0" />
  },
  'format-warning': {
    box: 'bg-amber-50 border-amber-300 text-amber-900',
    label: '정답 · 권장 표기 확인',
    icon: <IconAlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
  },
  wrong: {
    box: 'bg-red-50 border-red-300 text-red-900',
    label: '오답',
    icon: <IconXCircle className="w-5 h-5 text-red-600 shrink-0" />
  },
  wrongLanguage: {
    box: 'bg-amber-50 border-amber-300 text-amber-900',
    label: '입력 언어 확인',
    icon: <IconAlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
  }
};

export function AnswerFeedback({
  evaluation,
  children
}: {
  evaluation: AnswerEvaluation;
  children?: ReactNode;
}) {
  const style = FEEDBACK[evaluation.wrongLanguage ? 'wrongLanguage' : evaluation.status];
  return (
    <div aria-live="polite" className={`p-3 rounded-lg border text-sm space-y-1.5 ${style.box}`}>
      <div className="font-bold flex items-start gap-2">
        {style.icon}
        <span>
          [{style.label}] {evaluation.message}
        </span>
      </div>
      {children}
    </div>
  );
}

/** 네이티브 dialog: 초점 가두기와 ESC 닫기를 브라우저가 처리한다. */
export function Modal({
  title,
  onClose,
  children,
  wide = false,
  hideTitle = false
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  /** 제목을 화면에는 보이지 않고 화면 낭독기에만 알린다. */
  hideTitle?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${wide ? 'max-w-2xl' : 'max-w-md'} rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/50`}
    >
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          {!hideTitle && <h2 className="text-lg font-bold">{title}</h2>}
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="ml-auto p-2 -m-2 rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <IconX />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
