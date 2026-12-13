import { CHEMISTRY_UNITS } from './data/course.ts';
import type {
  LastSessionState,
  MistakeCategory,
  MistakeRecord,
  QuizQuestion,
  UnitActivityMode,
  UnitProgress
} from './types.ts';

export type ProgressMap = Record<number, UnitProgress>;

export const getOrCreateProgress = (prev: ProgressMap, unitId: number): UnitProgress =>
  prev[unitId] || {
    unitId,
    conceptRead: false,
    typingCompleted: false,
    typingProgress: 0,
    quizBestScore: null,
    advancedBestScore: null,
    wrongQuestionIds: [],
    updatedAt: new Date().toISOString()
  };

export const MODE_LABEL: Record<UnitActivityMode, string> = {
  concept: '개념 학습',
  typing: '타자 학습실',
  quiz: '객관식 퀴즈',
  advanced: '심화 테스트'
};

export interface UnitStatus {
  label: string;
  style: string;
  pct: number;
}

export const getUnitStatus = (p: UnitProgress | undefined): UnitStatus => {
  if (!p) return { label: '미학습', style: 'bg-slate-100 text-slate-600', pct: 0 };
  let done = 0;
  if (p.conceptRead) done += 1;
  if (p.typingCompleted) done += 1;
  if (p.quizBestScore !== null) done += 1;
  if (p.advancedBestScore !== null) done += 1;
  const pct = Math.round((done / 4) * 100);
  if (done === 4) return { label: '완료 (4/4)', style: 'bg-green-50 text-green-700', pct: 100 };
  return { label: `진행 중 (${done}/4)`, style: 'bg-blue-50 text-blue-700', pct };
};

export interface HomeStats {
  overallPercent: number;
  avgAccuracy: number | null;
  topMistake: [MistakeCategory, number] | null;
  mistakeCategories: [MistakeCategory, number][];
  reviewQuestions: QuizQuestion[];
  hasAnyProgress: boolean;
}

/** 홈 학습 요약: 진행률, 평균 정답률, 자주 틀리는 규칙, 복습할 문제 */
export const computeHomeStats = (
  progressMap: ProgressMap,
  mistakes: MistakeRecord[],
  lastSession: LastSessionState | null,
  allQuestionsMap: Record<string, QuizQuestion>
): HomeStats => {
  let completedSteps = 0;
  const totalSteps = CHEMISTRY_UNITS.length * 4;
  const scores: number[] = [];

  CHEMISTRY_UNITS.forEach((u) => {
    const p = progressMap[u.id];
    if (!p) return;
    if (p.conceptRead) completedSteps += 1;
    if (p.typingCompleted) completedSteps += 1;
    if (p.quizBestScore !== null) {
      completedSteps += 1;
      scores.push(p.quizBestScore);
    }
    if (p.advancedBestScore !== null) {
      completedSteps += 1;
      scores.push(p.advancedBestScore);
    }
  });

  const overallPercent = Math.round((completedSteps / totalSteps) * 100);
  const avgAccuracy =
    scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

  // 자주 틀리는 규칙 집계
  const categoryTotals: Record<MistakeCategory, number> = {
    주사슬: 0,
    번호: 0,
    접두어: 0,
    접미어: 0,
    표기: 0
  };
  mistakes.forEach((m) => {
    categoryTotals[m.category] = (categoryTotals[m.category] || 0) + m.count;
  });
  const sortedMistakeCategories = (Object.entries(categoryTotals) as [MistakeCategory, number][])
    .filter(([, cnt]) => cnt > 0)
    .sort((a, b) => b[1] - a[1]);

  // 복습할 문제 (최근 틀린 것부터)
  const reviewQuestionIds = Array.from(
    new Set([
      ...mistakes
        .filter((m) => !m.resolved)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((m) => m.questionId),
      ...Object.values(progressMap).flatMap((p) => p.wrongQuestionIds)
    ])
  );
  const reviewQuestions = reviewQuestionIds
    .map((id) => allQuestionsMap[id])
    .filter((q): q is QuizQuestion => Boolean(q));

  const hasAnyProgress =
    Object.keys(progressMap).length > 0 || lastSession !== null || mistakes.length > 0;

  return {
    overallPercent,
    avgAccuracy,
    topMistake: sortedMistakeCategories[0] || null,
    mistakeCategories: sortedMistakeCategories,
    reviewQuestions,
    hasAnyProgress
  };
};
