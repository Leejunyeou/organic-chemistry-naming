import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { IconCheck, IconChevronDown } from './icons.tsx';

/** 단원 선택 목록. 방향키·Home·End로 옮기고 Enter로 고르며 Esc로 닫는다. */
export function UnitSelect({
  units,
  value,
  onChange
}: {
  units: { id: number; title: string }[];
  value: number;
  onChange: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = units.findIndex((u) => u.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const show = () => {
    setActive(current);
    setOpen(true);
  };
  const choose = (i: number) => {
    setOpen(false);
    buttonRef.current?.focus();
    if (i !== current) onChange(units[i].id);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Tab') return setOpen(false);
    const last = units.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last
    };
    if (!open) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      show();
    } else if (e.key in moves) setActive(moves[e.key]);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape') setOpen(false);
    else return e.stopPropagation(); // 목록이 열려 있을 때 숫자 키가 퀴즈 답으로 들어가지 않게 한다.
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label="학습 단원 변경"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="unit-options"
        aria-activedescendant={open ? `unit-option-${units[active].id}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex items-center gap-2 rounded-lg border bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          open ? 'border-blue-600' : 'border-slate-200'
        }`}
      >
        <span>
          {value}단원. {units[current]?.title}
        </span>
        <IconChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          id="unit-options"
          role="listbox"
          aria-label="학습 단원"
          className="absolute left-0 top-full z-20 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-blue-900/10 sm:left-auto sm:right-0"
        >
          {units.map((u, i) => (
            <li
              key={u.id}
              id={`unit-option-${u.id}`}
              role="option"
              aria-selected={i === current}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm ${
                i === current ? 'font-bold text-blue-700' : 'font-medium text-slate-700'
              } ${i === active ? 'bg-blue-50' : ''}`}
            >
              <span className="flex-1">
                {u.id}단원. {u.title}
              </span>
              {i === current && <IconCheck className="h-3.5 w-3.5 shrink-0" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
