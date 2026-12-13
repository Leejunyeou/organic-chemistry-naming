import { BookmarkButton } from '../bookmarks.tsx';
import { IconRotateCcw, IconZoomIn } from '../icons.tsx';
import { MoleculeRenderer } from '../Molecule.tsx';
import type { MistakeCategory, MistakeRecord, QuizQuestion } from '../types.ts';

/** 아직 다시 맞히지 못한 문제를 모아 보여 준다. */
export function ReviewScreen({
  questions,
  mistakes,
  categories,
  setSize,
  onStart,
  onZoom
}: {
  questions: QuizQuestion[];
  mistakes: MistakeRecord[];
  categories: [MistakeCategory, number][];
  setSize: number;
  onStart: () => void;
  onZoom: (moleculeId: string, showNumbers: boolean) => void;
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">복습</h1>
        {questions.length > 0 && (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <IconRotateCcw className="h-4 w-4" />
            <span>{Math.min(questions.length, setSize)}문제 다시 풀기</span>
          </button>
        )}
      </div>

      {categories.length > 0 && (
        <ul aria-label="자주 틀리는 규칙" className="flex flex-wrap gap-2">
          {categories.map(([name, count]) => (
            <li key={name} className="rounded-lg border border-amber-200 bg-amber-50/50 px-2.5 py-1 text-sm font-semibold text-amber-800">
              {name} {count}회
            </li>
          ))}
        </ul>
      )}

      {questions.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center text-sm text-slate-600">
          퀴즈와 심화 테스트에서 틀린 문제가 여기에 모입니다.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {questions.map((q) => {
            const answer = q.options.find((o) => o.id === q.correctOptionId)!;
            const last = mistakes
              .filter((m) => m.questionId === q.id && !m.resolved)
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
            return (
              <li key={q.id} className="flex items-center gap-4 p-4">
                <div className="w-24 shrink-0 sm:w-32">
                  <MoleculeRenderer moleculeId={q.moleculeId} size="sm" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5 text-sm">
                  <div className="text-xs font-bold text-blue-700">{q.unitId}단원</div>
                  <h2 className="break-keep text-base font-bold text-slate-900">{answer.koreanName}</h2>
                  <p className="text-slate-600">{answer.iupacName}</p>
                  {last && (
                    <p className="break-words text-red-800">
                      내 답: <span className="line-through">{last.lastInput}</span>
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <button
                    type="button"
                    aria-label={`${answer.koreanName} 구조 확대`}
                    title="분자 구조 확대"
                    onClick={() => onZoom(q.moleculeId, false)}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <IconZoomIn />
                  </button>
                  <BookmarkButton id={q.id} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
