import type { FormEvent, RefObject } from 'react';
import { AnswerFeedback, inputPlaceholder } from '../components.tsx';
import { MISTAKE_RULE_GUIDE } from '../grading.ts';
import { IconArrowRight } from '../icons.tsx';
import { LanguageMenu } from '../LanguageMenu.tsx';
import type { AnswerEvaluation, LanguageMode, QuizQuestion } from '../types.ts';
import { PracticeFrame } from './PracticeFrame.tsx';
import { Explanation } from './QuizScreen.tsx';

export function AdvancedScreen({
  questions,
  index,
  languageMode,
  onLanguage,
  input,
  evaluation,
  notice,
  inputRef,
  onInput,
  onSubmit,
  onNext,
  onZoom
}: {
  questions: QuizQuestion[];
  index: number;
  languageMode: LanguageMode;
  onLanguage: (mode: LanguageMode) => void;
  input: string;
  evaluation: AnswerEvaluation | null;
  notice: AnswerEvaluation | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onInput: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onNext: () => void;
  onZoom: (moleculeId: string, showNumbers: boolean) => void;
}) {
  const question = questions[index];
  const answered = evaluation !== null;
  const canSubmit = input.trim().length > 0;
  const guide = evaluation?.mistakeCategory ? MISTAKE_RULE_GUIDE[evaluation.mistakeCategory] : null;

  return (
    <PracticeFrame
      questions={questions}
      index={index}
      tag={(q) => `${q.unitId}단원`}
      tone={!evaluation ? 'idle' : evaluation.status === 'wrong' ? 'wrong' : 'correct'}
      showNumbers={answered}
      onZoom={onZoom}
      controls={<LanguageMenu mode={languageMode} onChange={onLanguage} />}
    >
        <h1 className="sr-only">이 분자의 이름은?</h1>
        <form onSubmit={onSubmit} className="flex gap-2 pt-5">
          <input
            ref={inputRef}
            type="text"
            aria-label="화합물 이름"
            value={input}
            readOnly={answered}
            onChange={(e) => onInput(e.target.value)}
            placeholder={inputPlaceholder[languageMode]}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-slate-300 text-base font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 read-only:bg-slate-50"
          />
          {answered ? (
            <button
              type="button"
              data-next
              onClick={onNext}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shrink-0"
            >
              <span>{index + 1 < questions.length ? '다음 문제' : '결과 보기'}</span>
              <IconArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSubmit}
              className={`px-5 py-2.5 rounded-lg font-bold text-sm shrink-0 ${
                canSubmit ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              제출
            </button>
          )}
        </form>

        {notice && !answered && <AnswerFeedback evaluation={notice} />}
        {evaluation && (
          <div className="space-y-3">
            <AnswerFeedback evaluation={evaluation}>
              {evaluation.status === 'wrong' && (
                <p>
                  정답: <strong>{evaluation.recommended}</strong>
                </p>
              )}
            </AnswerFeedback>
            {guide && (
              <div className="p-3 rounded-lg border border-amber-200 bg-amber-50/50 text-sm text-amber-900">
                <div className="font-bold mb-1">{guide.title}</div>
                <p>{guide.advice}</p>
              </div>
            )}
            <Explanation question={question} />
          </div>
        )}
    </PracticeFrame>
  );
}
