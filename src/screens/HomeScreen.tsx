import { CHEMISTRY_UNITS } from '../data/course.ts';
import { IconPlay, IconTrash } from '../icons.tsx';
import { getUnitStatus, MODE_LABEL, type HomeStats, type ProgressMap } from '../progress.ts';
import type { LastSessionState } from '../types.ts';

/** 메인 화면: 이어서 학습, 나의 학습 현황, 단원 목록 */
export function HomeScreen({
  lastSession,
  stats,
  progressMap,
  onResume,
  onResetAll,
  onStartReview,
  onEnterUnit
}: {
  lastSession: LastSessionState | null;
  stats: HomeStats;
  progressMap: ProgressMap;
  onResume: () => void;
  onResetAll: () => void;
  onStartReview: () => void;
  onEnterUnit: (unitId: number) => void;
}) {
  return (
    <div className="space-y-10">
      {/* 상단 히어로 + 단일 주 행동 버튼 */}
      <section className="border-b border-slate-200 pb-8 space-y-6">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            유기화학 명명법
          </h1>
        </div>

        {/* 가장 큰 단일 주요 CTA */}
        <div className="border border-blue-200 bg-blue-50/50 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-blue-700">
              {lastSession ? '최근 학습' : '시작하기'}
            </div>
            <div className="text-lg sm:text-xl font-bold text-slate-900">
              {lastSession ? (
                <>
                  {lastSession.unitId}단원.{' '}
                  {CHEMISTRY_UNITS.find((u) => u.id === lastSession.unitId)?.title} —{' '}
                  <span className="text-blue-700">{MODE_LABEL[lastSession.mode]}</span>
                </>
              ) : (
                '1단원. 알케인과 사이클로알케인'
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onResume}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base transition-colors flex items-center justify-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <IconPlay className="w-4 h-4" />
            <span>{lastSession ? '이어서 학습' : '학습 시작'}</span>
          </button>
        </div>
      </section>

      {/* 나의 학습 현황 & 복습 추천 (기록이 있을 때 표시) */}
      {stats.hasAnyProgress && (
        <section aria-labelledby="progress-summary-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="progress-summary-heading" className="text-lg sm:text-xl font-bold text-slate-900">
              나의 학습 현황
            </h2>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600 px-2 py-1 rounded"
            >
              <IconTrash className="w-3.5 h-3.5" />
              <span>모든 학습 기록 삭제</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="border border-slate-200 rounded-xl p-4 bg-white">
              <div className="text-xs font-semibold text-slate-500 mb-1">전체 학습 진행률</div>
              <div className="text-2xl font-bold text-slate-900">{stats.overallPercent}%</div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-blue-600" style={{ width: `${stats.overallPercent}%` }} />
              </div>
            </div>
            <div className="border border-slate-200 rounded-xl p-4 bg-white">
              <div className="text-xs font-semibold text-slate-500 mb-1">평균 최고 정답률</div>
              <div className={`text-2xl font-bold ${stats.avgAccuracy !== null ? 'text-blue-700' : 'text-slate-400'}`}>
                {stats.avgAccuracy !== null ? `${stats.avgAccuracy}%` : '-'}
              </div>
            </div>
            <div className="border border-slate-200 rounded-xl p-4 bg-white">
              <div className="text-xs font-semibold text-slate-500 mb-1">자주 틀리는 규칙</div>
              {stats.topMistake ? (
                <>
                  <div className="text-lg font-bold text-amber-700">
                    {stats.topMistake[0]} 규칙 ({stats.topMistake[1]}회)
                  </div>
                </>
              ) : (
                <div className="text-2xl font-bold text-slate-400">-</div>
              )}
            </div>
          </div>

          {stats.reviewQuestions.length > 0 && (
            <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-sm text-slate-800">
                <span className="font-bold text-amber-800">틀렸던 문제 {stats.reviewQuestions.length}개</span>
              </div>
              <button
                type="button"
                onClick={onStartReview}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shrink-0"
              >
                다시 풀기
              </button>
            </div>
          )}
        </section>
      )}

      {/* 간결하게 압축된 학습 단원 목록 (8단원) */}
      <section aria-labelledby="unit-list-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
          <h2 id="unit-list-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
            단원
          </h2>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {CHEMISTRY_UNITS.map((unit) => {
            const status = getUnitStatus(progressMap[unit.id]);
            return (
              <div
                key={unit.id}
                className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-xs">
                      {unit.id}단원
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {unit.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded border border-slate-200 text-slate-600 text-xs font-medium">
                      {unit.level}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${status.style}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {unit.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-700 text-xs"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onEnterUnit(unit.id)}
                  className="w-full sm:w-auto px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  {status.pct === 0 ? '학습 시작' : status.pct === 100 ? '다시 보기' : '이어서 학습'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
