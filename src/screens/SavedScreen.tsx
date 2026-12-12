import { useState } from 'react';
import { BookmarkButton, useBookmarks } from '../bookmarks.tsx';
import { IconBookmark, IconZoomIn } from '../icons.tsx';
import { FormulaDisplay, MoleculeRenderer } from '../Molecule.tsx';
import type { QuizQuestion } from '../types.ts';
import { molarMass } from '../typing.ts';

export function SavedScreen({
  questions,
  onZoom
}: {
  questions: Record<string, QuizQuestion>;
  onZoom: (moleculeId: string, showNumbers: boolean) => void;
}) {
  const { ids } = useBookmarks();
  // 실수로 해제해도 다시 누를 수 있도록, 이 화면을 나갈 때까지 카드는 남겨 둔다.
  const [shown] = useState(() => ids.filter((id) => questions[id]));
  const count = ids.filter((id) => questions[id]).length;

  return (
    <section className="space-y-6">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">저장한 물질</h1>
        {shown.length > 0 && <span className="text-sm font-semibold tabular-nums text-slate-600">{count}개</span>}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center text-sm text-slate-600">
          분자 카드의 <IconBookmark className="inline h-4 w-4 align-text-bottom text-blue-600" /> 를 누르면 여기에 모입니다.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3">
          {shown.map((id) => {
            const q = questions[id];
            const answer = q.options.find((o) => o.id === q.correctOptionId)!;
            return (
              <li
                key={id}
                className={`flex flex-col rounded-xl border border-slate-200 bg-white p-3 transition-opacity ${ids.includes(id) ? '' : 'opacity-50'}`}
              >
                <div className="flex h-7 items-center gap-1">
                  <span className="mr-auto rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">{q.unitId}단원</span>
                  <button
                    type="button"
                    aria-label={`${answer.koreanName} 구조 확대`}
                    title="분자 구조 확대"
                    onClick={() => onZoom(q.moleculeId, false)}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <IconZoomIn />
                  </button>
                  <BookmarkButton id={id} />
                </div>
                <MoleculeRenderer moleculeId={q.moleculeId} />
                <div className="mb-3 mt-1 flex-1 text-center">
                  <h2 className="break-keep text-base font-bold text-slate-900">{answer.koreanName}</h2>
                  <p className="text-sm text-slate-600">{answer.iupacName}</p>
                </div>
                <div className="flex items-center justify-between border-t border-dashed border-slate-300 pt-2 font-mono text-xs">
                  <FormulaDisplay formula={q.formula} className="text-slate-900" />
                  <span className="text-slate-500">{molarMass(q.formula).toFixed(2)} g/mol</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
