import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { IconCheck } from './icons.tsx';
import type { LanguageMode } from './types.ts';

const LANGUAGES: { id: LanguageMode; label: string; mark: string }[] = [
  { id: 'ko', label: '한글', mark: '가' },
  { id: 'en', label: '영문', mark: 'A' },
  { id: 'mixed', label: '둘 다', mark: '가A' }
];

/** 이름 언어를 바꾸는 작은 버튼. 고른 값은 모든 화면에 적용되고 다음 방문에도 유지된다. */
export function LanguageMenu({
  mode,
  modes = ['ko', 'en', 'mixed'],
  onChange
}: {
  mode: LanguageMode;
  modes?: LanguageMode[];
  onChange: (mode: LanguageMode) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = LANGUAGES.find((l) => l.id === mode)!;
  const items = () => [...(rootRef.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]') ?? [])];

  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector<HTMLElement>('[aria-checked=true]')?.focus();
    const close = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const choose = (next: LanguageMode) => {
    setOpen(false);
    buttonRef.current?.focus();
    if (next !== mode) onChange(next);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return;
    e.stopPropagation(); // 열려 있을 때 숫자·Enter 키가 퀴즈 답으로 들어가지 않게 한다.
    if (e.key === 'Tab') return setOpen(false);
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    }
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const all = items();
    all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length]?.focus();
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`이름 언어: ${current.label}`}
        title={`이름 언어: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          open ? 'border-blue-600' : 'border-slate-200'
        }`}
      >
        {current.mark}
      </button>
      {open && (
        <div
          role="menu"
          aria-label="이름 언어"
          className="absolute left-0 top-full z-20 mt-1.5 w-32 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-blue-900/10"
        >
          {LANGUAGES.filter((l) => modes.includes(l.id)).map((l) => (
            <button
              key={l.id}
              type="button"
              role="menuitemradio"
              aria-checked={l.id === mode}
              tabIndex={-1}
              onMouseEnter={(e) => e.currentTarget.focus()}
              onClick={() => choose(l.id)}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm focus:bg-blue-50 focus:outline-none ${
                l.id === mode ? 'font-bold text-blue-700' : 'font-medium text-slate-700'
              }`}
            >
              <span className="flex-1">{l.label}</span>
              {l.id === mode && <IconCheck className="h-3.5 w-3.5 shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
