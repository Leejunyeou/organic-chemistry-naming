import { CHEMISTRY_UNITS } from './data/course.ts';
import { IconArrowLeft, IconCheck } from './icons.tsx';
import type { UnitActivityMode, UnitProgress } from './types.ts';
import { UnitSelect } from './UnitSelect.tsx';

/** 단원 진입 후 상단 4단계 활동 전환 바 (개념 → 타자 → 퀴즈 → 심화) */
export function UnitStepper({
  active,
  unitId,
  progress,
  onOpen,
  onHome,
  onResetUnit
}: {
  active: UnitActivityMode;
  unitId: number;
  progress: UnitProgress | undefined;
  onOpen: (unitId: number, mode: UnitActivityMode) => void;
  onHome: () => void;
  onResetUnit: () => void;
}) {
  const steps: { id: UnitActivityMode; label: string; done: boolean; onClick: () => void }[] = [
    { id: 'concept', label: '1. 개념', done: Boolean(progress?.conceptRead), onClick: () => onOpen(unitId, 'concept') },
    { id: 'typing', label: '2. 타자', done: Boolean(progress?.typingCompleted), onClick: () => onOpen(unitId, 'typing') },
    { id: 'quiz', label: '3. 퀴즈', done: progress?.quizBestScore !== null && progress?.quizBestScore !== undefined, onClick: () => onOpen(unitId, 'quiz') },
    { id: 'advanced', label: '4. 심화', done: progress?.advancedBestScore !== null && progress?.advancedBestScore !== undefined, onClick: () => onOpen(unitId, 'advanced') }
  ];

  return (
    <div className="space-y-3 pb-4 border-b border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onHome}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1"
        >
          <IconArrowLeft className="w-4 h-4" />
          <span>단원 목록</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <UnitSelect
            units={CHEMISTRY_UNITS}
            value={unitId}
            onChange={(nextId) => onOpen(nextId, active)}
          />
          {progress && (
            <button
              type="button"
              onClick={onResetUnit}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-500 hover:text-red-600 hover:border-red-200"
            >
              기록 초기화
            </button>
          )}
        </div>
      </div>

      {/* 4단계 학습 순서 바 */}
      <nav aria-label="단원 학습 단계" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {steps.map((st) => {
          const isCurrent = st.id === active;
          return (
            <button
              key={st.id}
              type="button"
              onClick={st.onClick}
              aria-current={isCurrent ? 'step' : undefined}
              className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isCurrent
                  ? 'bg-blue-600 text-white border-blue-600'
                  : st.done
                  ? 'bg-blue-50/70 text-blue-800 border-blue-200 hover:bg-blue-100'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st.done && <IconCheck className="w-3.5 h-3.5 shrink-0" />}
              <span>{st.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
