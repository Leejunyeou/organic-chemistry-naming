import { BookmarkButton } from '../bookmarks.tsx';
import { MOLECULES } from '../data/course.ts';
import { groupMarks } from '../data/groupQuestions.ts';
import { IconArrowRight, IconCheckCircle, IconRotateCcw, IconXCircle } from '../icons.tsx';
import { MoleculeRenderer } from '../Molecule.tsx';
import type { QuizQuestion } from '../types.ts';

export interface ResultRow {
  question: QuizQuestion;
  correct: boolean;
  userAnswer: string;
  correctAnswer: string;
  note?: string;
}

export function ResultScreen({
  title,
  rows,
  retryMode,
  onRetryWrong,
  onRestart,
  next
}: {
  title: string;
  rows: ResultRow[];
  retryMode: boolean;
  onRetryWrong: () => void;
  onRestart: () => void;
  next: { label: string; onClick: () => void };
}) {
  const correctCount = rows.filter((r) => r.correct).length;
  const wrongCount = rows.length - correctCount;
  const score = rows.length ? Math.round((correctCount / rows.length) * 100) : 0;

  const primary = 'bg-blue-600 hover:bg-blue-700 text-white';
  const secondary = 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800';
  const button =
    'w-full sm:w-auto px-5 py-3 rounded-lg font-semibold text-sm sm:text-base flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';

  return (
    <div className="space-y-6">
      <section className="border border-slate-200 rounded-xl p-6 sm:p-8 bg-white text-center space-y-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{title}</h1>
        <div className={`text-5xl font-bold ${wrongCount === 0 ? 'text-green-700' : 'text-blue-700'}`}>{score}점</div>
        <p className="text-sm sm:text-base text-slate-700">
          {rows.length}문항 중 {correctCount}문항 정답
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-2">
          {wrongCount > 0 && (
            <button type="button" onClick={onRetryWrong} className={`${button} ${primary}`}>
              <IconRotateCcw />
              <span>틀린 {wrongCount}문항 다시 풀기</span>
            </button>
          )}
          <button type="button" onClick={next.onClick} className={`${button} ${wrongCount > 0 ? secondary : primary}`}>
            <span>{next.label}</span>
            <IconArrowRight />
          </button>
          <button type="button" onClick={onRestart} className={`${button} ${secondary}`}>
            {retryMode ? '다시 풀기' : '새 문제로 다시 풀기'}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">문항별 결과</h2>
        <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {rows.map((row) => (
            <li key={row.question.id} className="p-4 sm:p-5 flex items-center gap-4">
              <div className="w-24 sm:w-32 shrink-0">
                <MoleculeRenderer
                  moleculeId={row.question.moleculeId}
                  highlight={groupMarks(row.question, MOLECULES[row.question.moleculeId])}
                  size="sm"
                />
              </div>
              <div className="min-w-0 flex-1 text-sm space-y-1">
                <div className="flex items-start gap-1.5 font-bold text-slate-900">
                  {row.correct ? (
                    <IconCheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                  ) : (
                    <IconXCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                  <span className="sr-only">{row.correct ? '정답' : '오답'}</span>
                  <span>{row.correctAnswer}</span>
                </div>
                {!row.correct && (
                  <p className="text-red-800 break-words">
                    내 답: <span className="line-through">{row.userAnswer}</span>
                  </p>
                )}
                {row.note && <p className="text-xs sm:text-sm text-slate-600">{row.note}</p>}
              </div>
              <BookmarkButton id={row.question.group?.baseId ?? row.question.id} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
