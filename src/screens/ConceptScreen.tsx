import { useEffect, useState } from 'react';
import {
  IconCheckCircle,
  IconEye,
  IconEyeOff,
  IconKeyboard,
  IconListChecks,
  IconRotateCcw,
  IconXCircle
} from '../icons.tsx';
import { FormulaDisplay, MoleculeRenderer } from '../Molecule.tsx';
import type { UnitData } from '../types.ts';
import { DeepConcepts } from './DeepConcepts.tsx';
import { GroupLesson } from './GroupLesson.tsx';

const CONCEPT_SECTIONS = [
  ['sec-groups', '1. 작용기와 치환기'],
  ['sec-rules', '2. 핵심 규칙'],
  ['sec-compare', '3. 비교 문제'],
  ['sec-affixes', '4. 접두어·접미어'],
  ['sec-guided', '5. 단계별 풀이'],
  ['sec-deep', '6. 심화 개념'],
  ['sec-checks', '7. 심화 확인']
];

/**
 * 개념 학습 화면
 * - 범위/예외 명시, 규칙→구조→정답→오답→이유, 비교 문제, 4단계 능동 풀이
 *
 * openKey가 바뀔 때마다(개념 화면을 새로 열 때마다) 비교 문제·단계별 풀이·번호 표시를 처음 상태로 되돌린다.
 */
export function ConceptScreen({
  unit,
  openKey,
  onZoom,
  onStartTyping,
  onStartQuiz
}: {
  unit: UnitData;
  openKey: number;
  onZoom: (moleculeId: string, showNumbers: boolean) => void;
  onStartTyping: () => void;
  onStartQuiz: () => void;
}) {
  const [showConceptNumbers, setShowConceptNumbers] = useState<boolean>(true);
  const [compareAnswer, setCompareAnswer] = useState<'A' | 'B' | null>(null);
  const [guidedStepIdx, setGuidedStepIdx] = useState<number>(0);
  const [guidedFeedback, setGuidedFeedback] = useState<{ text: string; isCorrect: boolean } | null>(null);
  const [guidedCompleted, setGuidedCompleted] = useState<boolean>(false);

  const [seenOpenKey, setSeenOpenKey] = useState(openKey);
  if (seenOpenKey !== openKey) {
    setSeenOpenKey(openKey);
    setCompareAnswer(null);
    setGuidedStepIdx(0);
    setGuidedFeedback(null);
    setGuidedCompleted(false);
    setShowConceptNumbers(true);
  }

  // 단계별 풀이: 정답을 고르면 설명을 읽을 시간을 두고 다음 단계로 넘어간다.
  useEffect(() => {
    if (!guidedFeedback?.isCorrect || guidedCompleted) return;
    const timer = setTimeout(() => {
      setGuidedStepIdx((step) => step + 1);
      setGuidedFeedback(null);
    }, 1400);
    return () => clearTimeout(timer);
  }, [guidedFeedback, guidedCompleted]);

  return (
    <>
      <div className="space-y-2">
        <div className="text-sm font-semibold text-blue-700">{unit.id}단원</div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{unit.title}</h1>
        <nav aria-label="이 페이지의 내용" className="flex flex-wrap gap-1.5 pt-2">
          {CONCEPT_SECTIONS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      <GroupLesson key={`groups-${unit.id}`} unitId={unit.id} onZoom={onZoom} />

      {/* 2. 규칙 → 구조 표시 → 정답 예시 → 흔한 오답 → 틀린 이유 */}
      <section id="sec-rules" className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">2. 핵심 규칙</h2>
          <button
            type="button"
            onClick={() => setShowConceptNumbers((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
          >
            {showConceptNumbers ? <IconEyeOff className="w-3.5 h-3.5" /> : <IconEye className="w-3.5 h-3.5" />}
            <span>{showConceptNumbers ? '탄소 번호 숨기기' : '탄소 번호 표시'}</span>
          </button>
        </div>

        <div className="space-y-4">
          {unit.structuredRules.map((item, idx) => (
            <div key={idx} className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
              <div>
                <div className="text-xs font-bold text-blue-600 mb-0.5">규칙 {idx + 1}</div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{item.title}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{item.rule}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <MoleculeRenderer
                    moleculeId={item.moleculeId}
                    showNumbers={showConceptNumbers}
                    onZoom={onZoom}
                    size="sm"
                  />
                </div>
                <div className="md:col-span-7 space-y-2.5 text-sm">
                  <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-900 flex items-start gap-2">
                    <IconCheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold mr-1.5">정답 예시:</span>
                      <span>{item.correctExample}</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-900 flex items-start gap-2">
                    <IconXCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold mr-1.5">흔한 오답:</span>
                      <span className="line-through opacity-80">{item.commonMistake}</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm">
                    <strong className="text-slate-900 mr-1.5">틀린 이유:</strong>
                    {item.mistakeReason}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. "둘 중 어느 쪽이 맞나?" 인터랙티브 비교 문제 */}
      <section id="sec-compare" className="border border-blue-200 rounded-xl p-5 sm:p-6 bg-blue-50/30 space-y-4 scroll-mt-20">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            3. 둘 중 어느 쪽이 맞을까요?
          </h2>
          <p className="text-sm text-slate-700">{unit.comparisonQuiz.prompt}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <MoleculeRenderer
            moleculeId={unit.comparisonQuiz.moleculeId}
            showNumbers={compareAnswer !== null}
            onZoom={onZoom}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(['A', 'B'] as const).map((opt) => {
            const text = opt === 'A' ? unit.comparisonQuiz.optionA : unit.comparisonQuiz.optionB;
            const isSelected = compareAnswer === opt;
            const isCorrect = unit.comparisonQuiz.correct === opt;
            let cls = 'bg-white border-slate-300 text-slate-800 hover:border-blue-500';
            if (compareAnswer !== null) {
              if (isCorrect) cls = 'bg-green-50 border-green-500 text-green-900 font-bold';
              else if (isSelected) cls = 'bg-red-50 border-red-500 text-red-900';
              else cls = 'bg-slate-50 border-slate-200 text-slate-400';
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setCompareAnswer(opt)}
                className={`p-4 rounded-xl border text-left text-sm transition-colors flex items-center justify-between gap-2 ${cls}`}
              >
                <span>{opt}. {text}</span>
                {compareAnswer !== null && isCorrect && <IconCheckCircle className="w-5 h-5 text-green-600 shrink-0" />}
                {compareAnswer !== null && isSelected && !isCorrect && <IconXCircle className="w-5 h-5 text-red-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        {compareAnswer !== null && (
          <div
            aria-live="polite"
            className={`p-4 rounded-lg border text-sm ${
              compareAnswer === unit.comparisonQuiz.correct
                ? 'bg-green-50 border-green-300 text-green-900'
                : 'bg-red-50 border-red-300 text-red-900'
            }`}
          >
            <div className="font-bold mb-1">
              {compareAnswer === unit.comparisonQuiz.correct ? '정답입니다!' : '다시 확인해 보세요!'}
            </div>
            <p>{unit.comparisonQuiz.reason}</p>
          </div>
        )}
      </section>

      {/* 4. 주요 접두어와 접미어 표 */}
      <section id="sec-affixes" className="border border-slate-200 rounded-xl p-5 bg-white space-y-3 scroll-mt-20">
        <h2 className="text-lg font-bold text-slate-900">4. 주요 접두어와 접미어</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="py-2.5 px-3 font-bold">구분</th>
                <th className="py-2.5 px-3 font-bold">접두어 / 접미어</th>
                <th className="py-2.5 px-3 font-bold">의미</th>
                <th className="py-2.5 px-3 font-bold">예시</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {unit.prefixSuffixTable.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 font-medium text-slate-800">{row.category}</td>
                  <td className="py-2.5 px-3 font-bold text-blue-700">{row.term}</td>
                  <td className="py-2.5 px-3 text-slate-700">{row.meaning}</td>
                  <td className="py-2.5 px-3 text-slate-800">{row.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. 단계별 능동 풀이 (주사슬 → 번호 → 치환기 → 최종 명명) */}
      <section id="sec-guided" className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-white space-y-5 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">5. 단계별 풀이</h2>
          </div>
          {guidedCompleted && (
            <button
              type="button"
              onClick={() => {
                setGuidedStepIdx(0);
                setGuidedFeedback(null);
                setGuidedCompleted(false);
              }}
              className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              <IconRotateCcw className="w-3.5 h-3.5" />
              <span>처음부터 다시 풀기</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-5 border border-slate-200 rounded-xl p-4 bg-slate-50/50 text-center space-y-2">
            <MoleculeRenderer
              moleculeId={unit.guidedExample.moleculeId}
              showNumbers={guidedStepIdx >= 1 || guidedCompleted}
              onZoom={onZoom}
            />
            <div className="text-xs text-slate-600">
              분자식: <FormulaDisplay formula={unit.guidedExample.formula} className="font-bold text-slate-900" />
            </div>
            {guidedCompleted && (
              <div className="pt-2 border-t border-slate-200">
                <div className="font-bold text-blue-700">{unit.guidedExample.koreanName}</div>
                <div className="text-xs font-mono text-slate-600">{unit.guidedExample.iupacName}</div>
              </div>
            )}
          </div>

          <div className="md:col-span-7 space-y-4">
            {/* 단계 진행 표시 */}
            <div className="flex flex-wrap gap-1.5">
              {unit.guidedExample.steps.map((st, idx) => (
                <span
                  key={st.label}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    guidedCompleted || idx < guidedStepIdx
                      ? 'bg-green-100 text-green-800'
                      : idx === guidedStepIdx
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {st.label}
                </span>
              ))}
            </div>

            {!guidedCompleted ? (
              (() => {
                const activeStep = unit.guidedExample.steps[guidedStepIdx];
                return (
                  <div className="space-y-3">
                    <div className="font-bold text-slate-900 text-sm sm:text-base">
                      {activeStep.question}
                    </div>
                    <div className="space-y-2">
                      {activeStep.choices.map((ch, cIdx) => (
                        <button
                          key={cIdx}
                          type="button"
                          disabled={Boolean(guidedFeedback?.isCorrect)}
                          onClick={() => {
                            setGuidedFeedback({ text: ch.feedback, isCorrect: ch.isCorrect });
                            if (ch.isCorrect && guidedStepIdx + 1 === unit.guidedExample.steps.length) {
                              setGuidedCompleted(true);
                            }
                          }}
                          className="w-full p-3.5 rounded-lg border border-slate-300 bg-white hover:border-blue-500 hover:bg-blue-50/40 text-left text-sm font-medium text-slate-800 transition-colors"
                        >
                          {ch.text}
                        </button>
                      ))}
                    </div>
                    {guidedFeedback && (
                      <div
                        aria-live="polite"
                        className={`p-3 rounded-lg border text-xs sm:text-sm flex items-start gap-2 ${
                          guidedFeedback.isCorrect
                            ? 'bg-green-50 border-green-300 text-green-900'
                            : 'bg-red-50 border-red-300 text-red-900'
                        }`}
                      >
                        {guidedFeedback.isCorrect ? (
                          <IconCheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                        ) : (
                          <IconXCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <span>{guidedFeedback.text}</span>
                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="p-4 rounded-xl bg-green-50 border border-green-200 space-y-2 text-sm text-green-900">
                <div className="font-bold flex items-center gap-1.5">
                  <IconCheckCircle className="w-5 h-5 text-green-600" />
                  <span>완성했습니다</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <DeepConcepts key={unit.id} unitId={unit.id} onZoom={onZoom} />

      {/* 다음 단계 이동 버튼 */}
      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-end gap-2.5">
        <button
          type="button"
          onClick={onStartTyping}
          className="w-full sm:w-auto px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2"
        >
          <IconKeyboard className="w-4 h-4" />
          <span>타자 학습실</span>
        </button>
        <button
          type="button"
          onClick={onStartQuiz}
          className="w-full sm:w-auto px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm sm:text-base flex items-center justify-center gap-2"
        >
          <IconListChecks className="w-4 h-4 text-blue-600" />
          <span>객관식 퀴즈</span>
        </button>
      </div>
    </>
  );
}
