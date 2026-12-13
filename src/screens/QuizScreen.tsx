import { useEffect, useMemo, useRef } from 'react';
import { MOLECULES } from '../data/course.ts';
import { groupMarks } from '../data/groupQuestions.ts';
import { IconArrowRight, IconCheckCircle, IconXCircle } from '../icons.tsx';
import { LanguageMenu } from '../LanguageMenu.tsx';
import type { LanguageMode, QuizQuestion } from '../types.ts';
import { PracticeFrame } from './PracticeFrame.tsx';

export function QuizScreen({
  questions,
  index,
  language,
  onLanguage,
  selectedOptionId,
  showNumbers,
  onToggleNumbers,
  onSelect,
  onNext,
  onZoom
}: {
  questions: QuizQuestion[];
  index: number;
  language: LanguageMode;
  onLanguage: (mode: LanguageMode) => void;
  selectedOptionId: string | null;
  showNumbers: boolean;
  onToggleNumbers: () => void;
  onSelect: (optionId: string) => void;
  onNext: () => void;
  onZoom: (moleculeId: string, showNumbers: boolean) => void;
}) {
  const question = questions[index];
  const nextRef = useRef<HTMLButtonElement>(null);
  const answered = selectedOptionId !== null;
  const isCorrect = selectedOptionId === question.correctOptionId;
  const correctOption = question.options.find((o) => o.id === question.correctOptionId);

  const group = question.group;
  const marks = useMemo(() => groupMarks(question, MOLECULES[question.moleculeId]), [question]);
  const prompt = !group ? '이 분자의 이름은?' : group.kind === 'main' ? '이 분자의 주요 작용기는?' : '노란색으로 칠해진 부분은 무엇일까요?';

  // 보기가 비활성화되면 초점이 사라지므로 다음 버튼으로 옮긴다.
  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true });
  }, [answered, question.id]);

  return (
    <PracticeFrame
      questions={questions}
      index={index}
      tag={(q) => `${q.unitId}단원`}
      tone={!answered ? 'idle' : isCorrect ? 'correct' : 'wrong'}
      // 역할 문제는 어디가 모체인지 보여야 하므로 번호를 항상 켠다.
      showNumbers={showNumbers || group?.kind === 'role'}
      onToggleNumbers={group?.kind === 'role' ? undefined : onToggleNumbers}
      highlight={group && (group.kind === 'role' || answered) ? marks : undefined}
      onZoom={onZoom}
      controls={<LanguageMenu mode={language} onChange={onLanguage} />}
    >
        <h1 className="pt-3 text-center text-base font-bold text-slate-900">{prompt}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {question.options.map((opt, i) => {
            const correct = opt.id === question.correctOptionId;
            const selected = opt.id === selectedOptionId;
            let cls = 'bg-white border-slate-300 text-slate-900 hover:border-blue-500 hover:bg-blue-50/40';
            if (answered) {
              if (correct) cls = 'bg-green-50 border-green-500 text-green-900';
              else if (selected) cls = 'bg-red-50 border-red-500 text-red-900';
              else cls = 'bg-slate-50 border-slate-200 text-slate-600';
            }
            return (
              <button
                key={opt.id}
                type="button"
                disabled={answered}
                onClick={() => onSelect(opt.id)}
                className={`p-3 rounded-lg border text-left transition-colors flex items-start gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${cls}`}
              >
                <span className="w-5 h-5 rounded border border-current/25 text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  {language !== 'en' && <span className="block font-bold text-sm break-keep">{opt.koreanName}</span>}
                  {language !== 'ko' && (
                    <span className={`block break-words ${language === 'en' ? 'font-bold text-sm' : 'text-xs opacity-80'}`}>{opt.iupacName}</span>
                  )}
                  {answered && !correct && opt.wrongReason && (
                    <span className="block text-xs mt-2 pt-2 border-t border-current/15">{opt.wrongReason}</span>
                  )}
                </span>
                {answered && correct && <IconCheckCircle className="w-5 h-5 text-green-600 shrink-0" />}
                {answered && selected && !correct && <IconXCircle className="w-5 h-5 text-red-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div aria-live="polite">
          {answered && (
            <div className="space-y-3">
              <div
                className={`p-3 rounded-lg border text-sm ${
                  isCorrect ? 'bg-green-50 border-green-300 text-green-900' : 'bg-red-50 border-red-300 text-red-900'
                }`}
              >
                <span className="font-bold">
                  {isCorrect ? '정답입니다!' : `오답입니다. 정답은 ${language === 'en' ? correctOption?.iupacName : correctOption?.koreanName}입니다.`}
                </span>
              </div>
              {group ? (
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700">
                  <p className="break-keep">{group.reason}</p>
                  <div className="mt-3 pt-3 border-t border-slate-200 font-bold text-slate-900">{group.name}</div>
                </div>
              ) : (
                <Explanation question={question} />
              )}
            </div>
          )}
        </div>

        {answered && (
          <div className="flex justify-end">
            <button
              ref={nextRef}
              type="button"
              data-next
              onClick={onNext}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <span>{index + 1 < questions.length ? '다음 문제' : '결과 보기'}</span>
              <IconArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
    </PracticeFrame>
  );
}

export function Explanation({ question }: { question: QuizQuestion }) {
  const rows = [
    ['주사슬', question.explanation.parentChain],
    ['번호', question.explanation.numbering],
    ['치환기·작용기', question.explanation.substituents]
  ];
  return (
    <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700">
      <div className="font-bold text-slate-900 mb-2">명명 과정</div>
      <dl className="space-y-1.5">
        {rows.map(([label, text]) => (
          <div key={label} className="sm:flex sm:gap-3">
            <dt className="font-semibold text-blue-700 sm:w-24 shrink-0">{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 pt-3 border-t border-slate-200 font-bold text-slate-900">{question.explanation.summary}</div>
    </div>
  );
}
