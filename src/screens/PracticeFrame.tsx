import type { CSSProperties, ReactNode } from 'react';
import { BookmarkButton } from '../bookmarks.tsx';
import { IconEye, IconEyeOff, IconZoomIn } from '../icons.tsx';
import type { Mark } from '../highlight.ts';
import { FormulaDisplay, MoleculeRenderer } from '../Molecule.tsx';
import type { QuizQuestion } from '../types.ts';
import { molarMass } from '../typing.ts';

const TONE = { idle: 'border-blue-600', correct: 'border-green-600', wrong: 'border-red-500' };

/** 타자·퀴즈·심화가 함께 쓰는 틀: 위에는 진행 표시, 가운데 분자 카드, 아래 답 쓰는 곳 */
export function PracticeFrame({
  questions,
  index,
  tag,
  controls,
  tone = 'idle',
  showNumbers,
  onToggleNumbers,
  highlight,
  onZoom,
  onCard,
  children
}: {
  questions: QuizQuestion[];
  index: number;
  tag: (question: QuizQuestion) => string;
  controls: ReactNode;
  tone?: keyof typeof TONE;
  showNumbers: boolean;
  onToggleNumbers?: () => void;
  /** 지금 카드의 구조식에서 칠할 자리 */
  highlight?: Mark[];
  onZoom: (moleculeId: string, showNumbers: boolean) => void;
  /** 카드를 눌렀을 때. 없으면 앞뒤 카드는 보이기만 한다. */
  onCard?: (index: number) => void;
  children: ReactNode;
}) {
  const iconButton =
    'rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';
  return (
    <section>
      <div className="mx-auto max-w-xl space-y-3">
        <div className="flex items-center justify-between gap-3">
          {controls}
          <span className="text-sm font-semibold tabular-nums text-slate-600">
            {index + 1} / {questions.length}
          </span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="practice-stage -mx-4 overflow-hidden py-5 sm:mx-0">
        <div className="practice-track flex gap-4" style={{ '--i': index } as CSSProperties}>
          {questions.map((q, i) => {
            const active = i === index;
            return (
              <div
                key={q.id}
                aria-hidden={!active}
                onMouseDown={onCard && ((e) => e.preventDefault())}
                onClick={onCard && (() => onCard(i))}
                className={`practice-card shrink-0 rounded-xl border bg-white p-3 transition-[opacity,border-color,box-shadow] duration-300 ${
                  active ? `${TONE[tone]} shadow-lg shadow-blue-900/10` : 'border-slate-200 opacity-30'
                } ${onCard && !active ? 'cursor-pointer hover:opacity-60' : ''}`}
              >
                <div className="flex h-7 items-center gap-1">
                  <span className="mr-auto rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">{tag(q)}</span>
                  {active && onToggleNumbers && (
                    <button
                      type="button"
                      aria-label={showNumbers ? '탄소 번호 숨기기' : '탄소 번호 표시'}
                      title={showNumbers ? '탄소 번호 숨기기' : '탄소 번호 표시'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleNumbers();
                      }}
                      className={iconButton}
                    >
                      {showNumbers ? <IconEyeOff /> : <IconEye />}
                    </button>
                  )}
                  {active && (
                    <button
                      type="button"
                      aria-label="분자 구조 확대"
                      title="분자 구조 확대"
                      onClick={(e) => {
                        e.stopPropagation();
                        onZoom(q.moleculeId, showNumbers);
                      }}
                      className={iconButton}
                    >
                      <IconZoomIn />
                    </button>
                  )}
                  {active && <BookmarkButton id={q.group?.baseId ?? q.id} />}
                  <span className="pl-1 font-mono text-xs text-slate-500">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <MoleculeRenderer moleculeId={q.moleculeId} showNumbers={active && showNumbers} highlight={active ? highlight : undefined} />
                <div className="mt-1 flex items-center justify-between border-t border-dashed border-slate-300 pt-2 font-mono text-xs">
                  <FormulaDisplay formula={q.formula} className="text-slate-900" />
                  <span className="text-slate-500">{molarMass(q.formula).toFixed(2)} g/mol</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-xl space-y-3">{children}</div>
    </section>
  );
}
