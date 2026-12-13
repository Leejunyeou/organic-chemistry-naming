import type { UnitActivityMode } from './types.ts';

export type ViewMode =
  | 'home'
  | 'review'
  | 'saved'
  | 'concept'
  | 'typing'
  | 'quiz'
  | 'result'
  | 'advanced'
  | 'advanced-result';

const PATHS: Record<Exclude<ViewMode, 'home' | 'review' | 'saved'>, string> = {
  concept: 'concept',
  typing: 'typing',
  quiz: 'quiz',
  result: 'quiz-result',
  advanced: 'advanced',
  'advanced-result': 'advanced-result'
};

/** 화면마다 주소를 부여해 뒤로 가기·새로고침·링크 공유가 되도록 한다. */
export const toHash = (view: ViewMode, unitId: number): string =>
  view === 'home' || view === 'review' || view === 'saved' ? `#${view}` : `#unit-${unitId}-${PATHS[view]}`;

/** 결과 화면 주소는 점수 데이터 없이 열 수 없으므로 해당 활동의 시작 화면으로 해석한다. */
export const parseHash = (hash: string): { unitId: number; mode: UnitActivityMode } | null => {
  const m = hash.match(/^#unit-([1-8])-(concept|typing|quiz|advanced)(?:-result)?$/);
  return m ? { unitId: Number(m[1]), mode: m[2] as UnitActivityMode } : null;
};

/** 단원 밖의 화면. 모르는 주소는 홈으로 본다. */
export const pageFromHash = (hash: string): 'home' | 'review' | 'saved' =>
  hash === '#review' ? 'review' : hash === '#saved' ? 'saved' : 'home';
